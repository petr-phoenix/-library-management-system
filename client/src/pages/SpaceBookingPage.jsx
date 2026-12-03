import { useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TOKEN_STORAGE_KEY = 'library_access_token';

const LIBRARY_SPACES = [
  {
    id: 'quiet-pod-a',
    name: 'Quiet Study Pod A (1st Floor, Capacity: 1)',
  },
  {
    id: 'quiet-pod-b',
    name: 'Quiet Study Pod B (1st Floor, Capacity: 1)',
  },
  {
    id: 'collab-room-1',
    name: 'Collaborative Group Room 1 (2nd Floor, Capacity: 6)',
  },
  {
    id: 'collab-room-2',
    name: 'Collaborative Group Room 2 (2nd Floor, Capacity: 8)',
  },
  {
    id: 'research-carrel-east',
    name: 'Research Reading Carrel — East Wing (3rd Floor, Capacity: 2)',
  },
  {
    id: 'media-lab',
    name: 'Digital Media & Audio Lab (Basement, Capacity: 4)',
  },
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const today = getTodayDateString();

  const [formData, setFormData] = useState({
    space: LIBRARY_SPACES[0].id,
    date: today,
    startTime: '09:00',
    endTime: '11:00',
  });
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError('');
    }
    if (confirmation) {
      setConfirmation(null);
    }
  };

  const validateForm = () => {
    if (!formData.space) {
      return 'Please select a library space.';
    }
    if (!formData.date) {
      return 'Please select a reservation date.';
    }
    if (formData.date < today) {
      return 'Reservation date cannot be in the past.';
    }
    if (!formData.startTime || !formData.endTime) {
      return 'Please specify both start and end times.';
    }
    if (formData.endTime <= formData.startTime) {
      return 'End time must be later than start time.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setConfirmation(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setError('Your session has expired. Please sign in again to book a space.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          space: formData.space,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(payload.message)
          ? payload.message.join(' ')
          : payload.message || `Booking failed (HTTP ${response.status}).`;
        throw new Error(message);
      }

      const selectedSpace = LIBRARY_SPACES.find(
        (item) => item.id === formData.space,
      );

      setConfirmation({
        id: payload.id || crypto.randomUUID(),
        spaceName: selectedSpace?.name || formData.space,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
      });
    } catch (err) {
      setError(err.message || 'Unable to submit space reservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="booking-page" aria-labelledby="space-booking-heading">
      <div className="booking-card">
        <h1 id="space-booking-heading">Book a Library Space</h1>
        <p className="booking-subtitle">
          Reserve a quiet study pod, collaborative group room, or media lab.
        </p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {confirmation && (
          <div className="booking-confirmation" role="status">
            <h2>Reservation Confirmed</h2>
            <p>
              <strong>{confirmation.spaceName}</strong> is reserved on{' '}
              <strong>{confirmation.date}</strong> from{' '}
              <strong>{confirmation.startTime}</strong> to{' '}
              <strong>{confirmation.endTime}</strong>.
            </p>
          </div>
        )}

        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="booking-space">Library Space</label>
            <select
              id="booking-space"
              name="space"
              value={formData.space}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            >
              {LIBRARY_SPACES.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="booking-date">Date</label>
            <input
              id="booking-date"
              name="date"
              type="date"
              min={today}
              value={formData.date}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="booking-start-time">Start Time</label>
              <input
                id="booking-start-time"
                name="startTime"
                type="time"
                value={formData.startTime}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="booking-end-time">End Time</label>
              <input
                id="booking-end-time"
                name="endTime"
                type="time"
                value={formData.endTime}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary booking-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting Reservation...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}
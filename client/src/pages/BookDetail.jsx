import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) {
      setError('Invalid book identifier.');
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchBook() {
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          throw new Error('Book not found.');
        }

        if (!response.ok) {
          throw new Error(`Failed to load book details (HTTP ${response.status}).`);
        }

        const data = await response.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (isLoading) {
    return (
      <section className="book-detail book-detail--loading" aria-busy="true">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <p>Loading book details...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="book-detail book-detail--error" role="alert">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <h2>Unable to Load Book</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (!book) {
    return null;
  }

  const isAvailable = book.copiesAvailable > 0;
  const reviews = Array.isArray(book.reviews) ? book.reviews : [];
  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : null;

  return (
    <article className="book-detail">
      <nav className="book-detail__nav">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
      </nav>

      <header className="book-detail__header">
        <div className="book-detail__badges">
          {book.genre?.name && (
            <span className="genre-badge">{book.genre.name}</span>
          )}
          <span
            className={`stock-badge ${
              isAvailable
                ? 'stock-badge--available'
                : 'stock-badge--unavailable'
            }`}
          >
            {isAvailable
              ? `${book.copiesAvailable} of ${book.totalCopies} copies available`
              : 'All copies checked out'}
          </span>
        </div>

        <h1 className="book-detail__title">{book.title}</h1>
        <p className="book-detail__author">by {book.author}</p>
      </header>

      <dl className="book-detail__specs">
        <div>
          <dt>ISBN</dt>
          <dd>{book.isbn}</dd>
        </div>
        {book.publishedYear && (
          <div>
            <dt>Published Year</dt>
            <dd>{book.publishedYear}</dd>
          </div>
        )}
        {book.genre?.name && (
          <div>
            <dt>Genre</dt>
            <dd>{book.genre.name}</dd>
          </div>
        )}
        <div>
          <dt>Inventory</dt>
          <dd>
            {book.copiesAvailable} available / {book.totalCopies} total
          </dd>
        </div>
      </dl>

      {book.genre?.description && (
        <section className="book-detail__genre-about">
          <h2>About {book.genre.name}</h2>
          <p>{book.genre.description}</p>
        </section>
      )}

      <section className="book-detail__reviews" aria-labelledby="reviews-heading">
        <div className="reviews-header">
          <h2 id="reviews-heading">
            Patron Reviews ({reviews.length})
          </h2>
          {averageRating && (
            <span className="average-rating">
              Average Rating: <strong>{averageRating} / 5</strong>
            </span>
          )}
        </div>

        {reviews.length === 0 ? (
          <p className="reviews-empty">
            No patron reviews yet for this title.
          </p>
        ) : (
          <ul className="reviews-list">
            {reviews.map((review) => (
              <li key={review.id} className="review-item">
                <div className="review-item__header">
                  <strong>{review.user?.name || 'Library Patron'}</strong>
                  <span className="review-item__rating">
                    {review.rating} / 5
                  </span>
                </div>
                {review.comment && (
                  <p className="review-item__comment">{review.comment}</p>
                )}
                {review.createdAt && (
                  <time
                    className="review-item__date"
                    dateTime={review.createdAt}
                  >
                    {new Date(review.createdAt).toLocaleDateString()}
                  </time>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
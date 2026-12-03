import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const PAGE_SIZE = 12;

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
  });
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [error, setError] = useState('');

  // Debounce search input so rapid keystrokes do not flood GET /books
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Load available genres once on mount for the genre filter
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        const response = await fetch(`${API_BASE_URL}/genres`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Failed to load genres.');
        }
        const data = await response.json();
        setGenres(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching genres:', err);
        }
      }
    }

    fetchGenres();
    return () => controller.abort();
  }, []);

  // Fetch filtered and paginated books whenever shared filter state changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setIsLoadingBooks(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        if (debouncedSearch) {
          params.set('search', debouncedSearch);
        }
        if (selectedGenreId) {
          params.set('genreId', selectedGenreId);
        }

        const response = await fetch(
          `${API_BASE_URL}/books?${params.toString()}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Unable to load catalog (HTTP ${response.status}).`);
        }

        const payload = await response.json();
        setBooks(Array.isArray(payload.data) ? payload.data : []);
        if (payload.meta) {
          setMeta(payload.meta);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'An unexpected error occurred.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingBooks(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [debouncedSearch, selectedGenreId, page]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenreChange = (event) => {
    setSelectedGenreId(event.target.value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setSelectedGenreId('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(debouncedSearch || selectedGenreId);

  return (
    <section className="home-page">
      <div className="catalog-controls" role="region" aria-label="Catalog filters">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Search by title or author..."
        />

        <div className="genre-filter">
          <label htmlFor="genre-select" className="sr-only">
            Filter by Genre
          </label>
          <select
            id="genre-select"
            className="genre-select"
            value={selectedGenreId}
            onChange={handleGenreChange}
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
                {genre._count?.books !== undefined
                  ? ` (${genre._count.books})`
                  : ''}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={handleResetFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="catalog-summary">
        {!isLoadingBooks && !error && (
          <p>
            Showing <strong>{books.length}</strong> of{' '}
            <strong>{meta.total}</strong> books
          </p>
        )}
      </div>

      {error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : (
        <BookGrid books={books} isLoading={isLoadingBooks} />
      )}

      {meta.totalPages > 1 && (
        <nav className="pagination-controls" aria-label="Catalog pagination">
          <button
            type="button"
            disabled={page <= 1 || isLoadingBooks}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Previous
          </button>
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages || isLoadingBooks}
            onClick={() =>
              setPage((prev) => Math.min(meta.totalPages, prev + 1))
            }
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
//HomePage.jsx Alignment
//Alows HomePage.jsx to pass search state directly to BookGrid and SearchBar, ensuring that the search input is debounced in HomePage and forwarded to BookGrid without creating a duplicate debounce timer.

<BookGrid
  genreId={selectedGenreId}
  search={debouncedSearch}
  onClearFilters={handleResetFilters}
/>
//Wiring SearchBar in Homepage.jsx
//pass setSearch directly and forward search to BookGrid without a duplicate debounce timer in HomePage
SearchBar
  initialValue={search}
  onSearch={setSearch}
  placeholder="Search by title or author..."
  />
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const DEFAULT_LIMIT = 12;

export default function BookGrid({
  genreId = '',
  search = '',
  limit = DEFAULT_LIMIT,
  onClearFilters,
}) {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Reset pagination to page 1 whenever filter inputs change
  useEffect(() => {
    setPage(1);
  }, [genreId, search]);

  const fetchBooks = useCallback(
    async (signal) => {
      setIsLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (genreId) {
          params.set('genreId', genreId);
        }

        const trimmedSearch = search.trim();
        if (trimmedSearch) {
          params.set('search', trimmedSearch);
        }

        const response = await fetch(
          `${API_BASE_URL}/books?${params.toString()}`,
          { signal },
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load books (HTTP ${response.status}).`,
          );
        }

        const payload = await response.json();
        setBooks(Array.isArray(payload.data) ? payload.data : []);
        if (payload.meta) {
          setMeta(payload.meta);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message || 'Unable to load the book catalog right now.',
          );
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [genreId, search, page, limit],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal);
    return () => controller.abort();
  }, [fetchBooks, retryCount]);

  if (isLoading) {
    return (
      <div
        className="book-grid book-grid--loading"
        aria-busy="true"
        aria-label="Loading books"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <article key={index} className="book-card book-card--skeleton">
            <div className="skeleton-line skeleton-badge" />
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line skeleton-author" />
            <div className="skeleton-line skeleton-footer" />
          </article>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="book-grid-state book-grid-state--error" role="alert">
        <h3>Unable to Load Catalog</h3>
        <p>{error}</p>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    const hasFilters = Boolean(genreId || search.trim());

    return (
      <div className="book-grid-state book-grid-state--empty">
        <h3>No Books Found</h3>
        <p>
          {hasFilters
            ? 'No catalog titles match your current search or genre filter.'
            : 'The library catalog does not have any books yet.'}
        </p>
        {hasFilters && typeof onClearFilters === 'function' && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onClearFilters}
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="book-grid-wrapper">
      <p className="catalog-count">
        Showing <strong>{books.length}</strong> of{' '}
        <strong>{meta.total}</strong> books
      </p>

      <div className="book-grid">
        {books.map((book) => {
          const isAvailable = book.copiesAvailable > 0;

          return (
            <article key={book.id} className="book-card">
              <div className="book-card__header">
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
                    ? `${book.copiesAvailable} of ${book.totalCopies} available`
                    : 'Checked out'}
                </span>
              </div>

              <h2 className="book-card__title">
                <Link to={`/books/${book.id}`}>{book.title}</Link>
              </h2>

              <p className="book-card__author">by {book.author}</p>

              <div className="book-card__meta">
                {book.publishedYear && (
                  <span>Published {book.publishedYear}</span>
                )}
                <span>ISBN {book.isbn}</span>
              </div>

              <div className="book-card__actions">
                <Link to={`/books/${book.id}`} className="book-card__link">
                  View Details
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {meta.totalPages > 1 && (
        <nav className="pagination-controls" aria-label="Catalog pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Previous
          </button>
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() =>
              setPage((prev) => Math.min(meta.totalPages, prev + 1))
            }
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
//Imported BookCard in BookGrid.jsx and map over books using key={book.id}:
import BookCard from './BookCard';

// Inside BookGrid render output:
<div className="book-grid">
  {books.map((book) => (
    <BookCard key={book.id} book={book} />
  ))}
</div>
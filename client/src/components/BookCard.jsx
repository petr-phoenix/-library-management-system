import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  if (!book) {
    return null;
  }

  const isAvailable = book.copiesAvailable > 0;

  return (
    <article className="book-card">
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
}
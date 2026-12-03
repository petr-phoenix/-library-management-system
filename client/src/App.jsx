import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import BookDetailPage from './pages/BookDetailPage';
import CatalogPage from './pages/CatalogPage';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <Link to="/" className="brand-link">
              Library Catalog
            </Link>
            <nav aria-label="Primary navigation" className="nav-links">
              <Link to="/">Browse Books</Link>
            </nav>
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
//Route Alignment in client/src/App.jsx
// Updated app.jsx so that books/:Id point directly to Homepage and BookdetailPage. This is to ensure that the routing is aligned with the new structure of the application, where the CatalogPage serves as the main entry point for browsing books, and the BookDetailPage provides detailed information about a specific book based on its ID.
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <Link to="/" className="brand-link">
              Library Catalog
            </Link>
            <nav aria-label="Primary navigation" className="nav-links">
              <Link to="/">Browse Books</Link>
            </nav>
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
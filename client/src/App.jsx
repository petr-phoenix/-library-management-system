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

//Provider placement in client/src/App.jsx
// The ReadingListProvider is placed at the top level of the application, wrapping the entire app. This ensures that the reading list context is available throughout the application, allowing any component to access and manipulate the reading list state as needed.
//browserRouter wrapped inside the ReadingListProvider so the navigation badge, BookCard, BookDetail, and a dedicated Reading List page all share synchronized state

import { ReadingListProvider } from './context/ReadingListContext';

export default function App() {
  return (
    <ReadingListProvider>
      <BrowserRouter>{/* header, routes, and footer */}</BrowserRouter>
    </ReadingListProvider>
  );
}

//Wrapping routes in <ReadingListProvider>
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import {
  ReadingListProvider,
  useReadingList,
} from './context/ReadingListContext';
import BookDetail from './pages/BookDetail';
import HomePage from './pages/HomePage';
import './App.css';

function Navbar() {
  const { count } = useReadingList();

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand-link">
          Library Catalog
        </Link>
        <nav aria-label="Primary navigation" className="nav-links">
          <Link to="/">Browse Books</Link>
          <span className="reading-list-badge" aria-label="Saved books count">
            Reading List ({count})
          </span>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <ReadingListProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />

          <main className="app-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ReadingListProvider>
  );
}

//Route & Backend Alignment Details.//Register Routes in client/src/App.jsx: Add /login and /register inside <Routes>
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';



//Wrapping Protected Routes in client/src/App.jsx

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SpaceBookingPage from './pages/SpaceBookingPage';

// Inside <Routes>:
<Route path="/login" element={<LoginPage />} />
<Route path="/register" element={<RegisterPage />} />
<Route
  path="/book-space"
  element={
    <ProtectedRoute>
      <SpaceBookingPage />
    </ProtectedRoute>
  }
/>

//Protected Route Registration: Mount SpaceBookingPage behind <ProtectedRoute> so unauthenticated visitors are redirected to /login and returned to /book-space after signing in:

import SpaceBookingPage from './pages/SpaceBookingPage';

// Inside <Routes>:
<Route
  path="/book-space"
  element={
    <ProtectedRoute>
      <SpaceBookingPage />
    </ProtectedRoute>
  }
/>

//Wiring Navbar into client/src/App.jsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ReadingListProvider } from './context/ReadingListContext';
import BookDetail from './pages/BookDetail';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import './App.css';

export default function App() {
  return (
    <ReadingListProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />

          <main className="app-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/book-space"
                element={
                  <ProtectedRoute>
                    <SpaceBookingPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ReadingListProvider>
  );
}
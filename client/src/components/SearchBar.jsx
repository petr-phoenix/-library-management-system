import { useEffect, useRef, useState } from 'react';

export default function SearchBar({
  onSearch,
  initialValue = '',
  delay = 300,
  placeholder = 'Search books by title or author...',
}) {
  const [inputValue, setInputValue] = useState(initialValue);
  const lastEmittedRef = useRef(initialValue.trim());
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    setInputValue(initialValue);
    lastEmittedRef.current = initialValue.trim();
  }, [initialValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = inputValue.trim();
      if (trimmed !== lastEmittedRef.current) {
        lastEmittedRef.current = trimmed;
        onSearchRef.current?.(trimmed);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, delay]);

  const handleClear = () => {
    setInputValue('');
  };

  return (
    <div className="search-bar" role="search">
      <label htmlFor="catalog-search-input" className="sr-only">
        Search catalog
      </label>
      <input
        id="catalog-search-input"
        type="search"
        className="search-bar__input"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder={placeholder}
        aria-label="Search books by title or author"
      />
      {inputValue && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          Clear
        </button>
      )}
    </div>
  );
}
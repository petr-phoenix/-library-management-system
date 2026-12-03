import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

const STORAGE_KEY = 'library_reading_list_v1';

export const READING_LIST_ACTIONS = {
  ADD_BOOK: 'ADD_BOOK',
  REMOVE_BOOK: 'REMOVE_BOOK',
  CLEAR_LIST: 'CLEAR_LIST',
};

function loadReadingListFromStorage() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return [];
    }
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to restore reading list from localStorage:', error);
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case READING_LIST_ACTIONS.ADD_BOOK: {
      const book = action.payload;
      if (!book?.id) {
        return state;
      }

      const alreadyExists = state.some((item) => item.id === book.id);
      if (alreadyExists) {
        return state;
      }

      return [
        ...state,
        {
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          publishedYear: book.publishedYear ?? null,
          copiesAvailable: book.copiesAvailable ?? 0,
          totalCopies: book.totalCopies ?? 0,
          genre: book.genre ? { id: book.genre.id, name: book.genre.name } : null,
          addedAt: new Date().toISOString(),
        },
      ];
    }

    case READING_LIST_ACTIONS.REMOVE_BOOK: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;

      if (!targetId) {
        return state;
      }

      return state.filter((item) => item.id !== targetId);
    }

    case READING_LIST_ACTIONS.CLEAR_LIST:
      return [];

    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(
    readingListReducer,
    [],
    loadReadingListFromStorage,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.warn('Failed to persist reading list to localStorage:', error);
    }
  }, [items]);

  const addBook = useCallback((book) => {
    dispatch({ type: READING_LIST_ACTIONS.ADD_BOOK, payload: book });
  }, []);

  const removeBook = useCallback((bookOrId) => {
    dispatch({ type: READING_LIST_ACTIONS.REMOVE_BOOK, payload: bookOrId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: READING_LIST_ACTIONS.CLEAR_LIST });
  }, []);

  const isInReadingList = useCallback(
    (bookId) => items.some((item) => item.id === bookId),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      dispatch,
      addBook,
      removeBook,
      clearList,
      isInReadingList,
    }),
    [items, addBook, removeBook, clearList, isInReadingList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error(
      'useReadingList must be used within a ReadingListProvider.',
    );
  }
  return context;
}
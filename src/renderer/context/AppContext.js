import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

function accentColorToSoft(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.15)`;
}

const AppContext = createContext();

const initialState = {
  tasks: [],
  categories: [],
  tags: [],
  quickNotes: [],
  settings: {
    theme: 'dark',
    opacity: 0.92,
    fontSize: 14,
    defaultCategoryId: 'cat-default',
    title: '待办清单',
    accentColor: '#D4C0A0',
  },
  filterCategory: 'all',
  filterTag: 'all',
  showOverdueOnly: false,
  dateFilter: 'all',
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT_DATA':
      return {
        ...state,
        tasks: action.payload.tasks || [],
        categories: action.payload.categories || [],
        tags: action.payload.tags || [],
        quickNotes: action.payload.quickNotes || [],
        settings: { ...state.settings, ...(action.payload.settings || {}) },
      };

    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };

    case 'TOGGLE_TASK': {
      const tasks = state.tasks.map((t) =>
        t.id === action.payload ? { ...t, completed: !t.completed } : t
      );
      return { ...state, tasks };
    }

    case 'DELETE_TASK': {
      const tasks = state.tasks.filter((t) => t.id !== action.payload);
      return { ...state, tasks };
    }

    case 'REORDER_TASKS':
      return { ...state, tasks: action.payload };

    case 'SET_FILTER':
      return { ...state, [action.payload.key]: action.payload.value };

    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    case 'UPDATE_TASK': {
      const tasks = state.tasks.map((t) =>
        t.id === action.payload.id ? { ...t, ...action.payload.updates } : t
      );
      return { ...state, tasks };
    }

    case 'ADD_QUICK_NOTE':
      return { ...state, quickNotes: [action.payload, ...state.quickNotes] };

    case 'DELETE_QUICK_NOTE':
      return { ...state, quickNotes: state.quickNotes.filter((n) => n.id !== action.payload) };

    case 'UPDATE_QUICK_NOTE':
      return {
        ...state,
        quickNotes: state.quickNotes.map((n) =>
          n.id === action.payload.id ? { ...n, ...action.payload.updates } : n
        ),
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load data from Electron store on mount
  useEffect(() => {
    async function load() {
      if (window.electronAPI) {
        const data = await window.electronAPI.getAll();
        dispatch({ type: 'INIT_DATA', payload: data });
        // Apply theme
        const theme = data.settings?.theme || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        // Apply opacity
        const opacity = data.settings?.opacity ?? 0.92;
        document.documentElement.style.setProperty('--opacity', opacity);
        if (window.electronAPI.setOpacity) {
          window.electronAPI.setOpacity(opacity);
        }
        // Apply font size
        const fontSize = data.settings?.fontSize || 14;
        document.documentElement.style.fontSize = fontSize + 'px';
        // Apply accent color
        const accentColor = data.settings?.accentColor || '#D4C0A0';
        document.documentElement.style.setProperty('--accent', accentColor);
        const soft = accentColorToSoft(accentColor);
        document.documentElement.style.setProperty('--accent-soft', soft);
      }
    }
    load();
  }, []);

  // Save data whenever tasks/categories/tags change
  const saveData = useCallback(async (data) => {
    if (window.electronAPI) {
      await window.electronAPI.saveAll(data);
    }
  }, []);

  const wrappedDispatch = useCallback((action) => {
    dispatch(action);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch: wrappedDispatch, saveData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}

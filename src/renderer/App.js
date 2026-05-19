import React, { useState, useCallback, useEffect, useRef } from 'react';
import { isToday, isTomorrow, isThisWeek, isThisMonth } from 'date-fns';
import { AppProvider, useAppContext } from './context/AppContext';
import { ToastProvider, useToast } from './context/ToastContext';
import TitleBar from './components/TitleBar';
import TaskInput from './components/TaskInput';
import FilterBar from './components/FilterBar';
import TaskList from './components/TaskList';
import SettingsPanel from './components/SettingsPanel';
import TaskDetailPanel from './components/TaskDetailPanel';
import QuickNotes from './components/QuickNotes';
import Toast from './components/Toast';

const DATE_TABS = [
  { value: 'all', label: '全部' },
  { value: 'today', label: '今天' },
  { value: 'tomorrow', label: '明天' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
];

const TASK_CARD_HEIGHT = 50;
const BASE_HEIGHT_COLLAPSED = 120;
const BASE_HEIGHT_INPUT = 212;
const FILTER_HEIGHT = 32;

function AppContent() {
  const { state, dispatch, saveData } = useAppContext();
  const { showToast } = useToast();
  const [showSettings, setShowSettings] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [viewMode, setViewMode] = useState('tasks');
  const prevStateRef = useRef(state);

  const selectedTask = selectedTaskId ? state.tasks.find((t) => t.id === selectedTaskId) : null;

  useEffect(() => {
    if (prevStateRef.current === state) return;
    prevStateRef.current = state;

    const timer = setTimeout(() => {
      saveData({
        tasks: state.tasks,
        categories: state.categories,
        tags: state.tags,
        quickNotes: state.quickNotes,
        settings: state.settings,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [state, saveData]);

  const filteredTasks = state.tasks.filter((t) => {
    if (state.filterCategory !== 'all' && t.categoryId !== state.filterCategory) return false;
    if (state.filterTag !== 'all' && !t.tagIds?.includes(state.filterTag)) return false;
    if (state.showOverdueOnly) {
      if (!t.dueDate || t.completed) return false;
      return new Date(t.dueDate) < new Date();
    }
    if (state.dateFilter !== 'all' && t.dueDate) {
      const d = new Date(t.dueDate);
      if (state.dateFilter === 'today' && !isToday(d)) return false;
      if (state.dateFilter === 'tomorrow' && !isTomorrow(d)) return false;
      if (state.dateFilter === 'week' && !isThisWeek(d, { weekStartsOn: 1 })) return false;
      if (state.dateFilter === 'month' && !isThisMonth(d)) return false;
      return true;
    }
    if (state.dateFilter !== 'all' && !t.dueDate) return false;
    return true;
  });

  // Auto-resize window
  useEffect(() => {
    if (!window.electronAPI?.resizeWindow) return;
    let height;
    if (viewMode === 'notes') {
      height = 140 + (state.quickNotes || []).length * 58;
    } else {
      const base = showInput ? BASE_HEIGHT_INPUT : BASE_HEIGHT_COLLAPSED;
      const filterExtra = showFilters ? FILTER_HEIGHT : 0;
      height = base + filterExtra + filteredTasks.length * TASK_CARD_HEIGHT;
    }
    window.electronAPI.resizeWindow(height);
  }, [filteredTasks.length, showInput, showFilters, viewMode, state.quickNotes?.length]);

  const addTask = useCallback((task) => {
    dispatch({ type: 'ADD_TASK', payload: task });
    setShowInput(false);
    showToast('已添加任务');
  }, [dispatch, showToast]);

  const toggleTask = useCallback((id) => {
    dispatch({ type: 'TOGGLE_TASK', payload: id });
    const task = state.tasks.find((t) => t.id === id);
    showToast(task?.completed ? '已取消完成' : '已标记完成');
  }, [dispatch, showToast, state.tasks]);

  const deleteTask = useCallback((id) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
    showToast('已删除任务');
  }, [dispatch, showToast]);

  const reorderTasks = useCallback((tasks) => {
    dispatch({ type: 'REORDER_TASKS', payload: tasks });
  }, [dispatch]);

  const setFilter = useCallback((key, value) => {
    dispatch({ type: 'SET_FILTER', payload: { key, value } });
  }, [dispatch]);

  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
    showToast('设置已保存');
  }, [dispatch, showToast]);

  const hasActiveFilters = state.filterCategory !== 'all' || state.filterTag !== 'all' || state.showOverdueOnly || state.dateFilter !== 'all';

  return (
    <>
      <TitleBar onSettingsClick={() => setShowSettings(!showSettings)} />
      {showSettings && (
        <>
          <div className="settings-overlay" onClick={() => setShowSettings(false)} />
          <SettingsPanel onClose={() => setShowSettings(false)} updateSettings={updateSettings} />
        </>
      )}
      <div className="main-layout">
        <div className="date-sidebar">
          {DATE_TABS.map((tab) => (
            <button
              key={tab.value}
              className={`date-tab ${state.dateFilter === tab.value ? 'active' : ''}`}
              onClick={() => { setFilter('dateFilter', tab.value); setViewMode('tasks'); }}
              title={tab.label}
            >
              {tab.label}
            </button>
          ))}
          <div className="sidebar-divider" />
          <button
            className={`mode-tab ${viewMode === 'notes' ? 'active' : ''}`}
            onClick={() => setViewMode(viewMode === 'notes' ? 'tasks' : 'notes')}
            title="随手记"
          >
            记
          </button>
        </div>
        <div className="main-content">
          {viewMode === 'notes' ? (
            <QuickNotes />
          ) : (
            <>
              {showInput ? (
                <TaskInput onAdd={addTask} onCancel={() => setShowInput(false)} />
              ) : (
                <button className="add-trigger" onClick={() => setShowInput(true)}>
                  <span className="add-trigger-icon">+</span>
                  <span>添加新任务</span>
                </button>
              )}

              {showFilters && (
                <FilterBar
                  setFilter={setFilter}
                  filterCategory={state.filterCategory}
                  filterTag={state.filterTag}
                  showOverdueOnly={state.showOverdueOnly}
                />
              )}

              <TaskList tasks={filteredTasks} onToggle={toggleTask} onDelete={deleteTask} onReorder={reorderTasks} onOpen={setSelectedTaskId} />

              <button
                className={`filter-toggle ${hasActiveFilters ? 'active' : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                {showFilters ? '收起筛选' : '筛选'}
                {hasActiveFilters && !showFilters ? ' ·' : ''}
              </button>
            </>
          )}
        </div>
      </div>
      <Toast />
      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => setSelectedTaskId(null)} />
      )}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AppProvider>
  );
}

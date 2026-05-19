import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { format, parseISO, isPast } from 'date-fns';

let subId = 0;

export default function TaskDetailPanel({ task, onClose }) {
  const { state, dispatch } = useAppContext();

  const [title, setTitle] = useState(task.text);
  const [notes, setNotes] = useState(task.notes || '');
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const notesTimerRef = useRef(null);

  const category = (state.categories || []).find((c) => c.id === task.categoryId);
  const isOverdue = task.dueDate && !task.completed && isPast(parseISO(task.dueDate));

  useEffect(() => {
    return () => {
      if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    };
  }, []);

  function save(updates) {
    dispatch({ type: 'UPDATE_TASK', payload: { id: task.id, updates } });
  }

  function handleNotesChange(value) {
    setNotes(value);
    if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    notesTimerRef.current = setTimeout(() => {
      save({ notes: value });
    }, 400);
  }

  function handleTitleBlur() {
    if (title.trim() && title !== task.text) {
      save({ text: title.trim() });
    }
  }

  function addSubtask() {
    if (!newSubtask.trim()) return;
    const updated = [...subtasks, { id: 's' + (++subId), text: newSubtask.trim(), completed: false }];
    setSubtasks(updated);
    setNewSubtask('');
    save({ subtasks: updated });
  }

  function toggleSubtask(id) {
    const updated = subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s));
    setSubtasks(updated);
    save({ subtasks: updated });
  }

  function deleteSubtask(id) {
    const updated = subtasks.filter((s) => s.id !== id);
    setSubtasks(updated);
    save({ subtasks: updated });
  }

  function handleSubtaskKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtask();
    }
  }

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  return (
    <div className="detail-overlay" onClick={handleOverlayClick}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="detail-header">
          <input
            type="checkbox"
            className="detail-checkbox"
            checked={task.completed}
            onChange={() => {
              save({ completed: !task.completed });
            }}
          />
          <input
            className="detail-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            placeholder="任务标题"
          />
          <button className="detail-close" onClick={onClose}>&#10005;</button>
        </div>

        {/* Meta row */}
        <div className="detail-meta">
          <label className="detail-field">
            <span className="detail-label">截止日期</span>
            <input
              type="date"
              value={task.dueDate || ''}
              onChange={(e) => save({ dueDate: e.target.value || null })}
            />
          </label>
          <label className="detail-field">
            <span className="detail-label">分类</span>
            <select
              value={task.categoryId || ''}
              onChange={(e) => save({ categoryId: e.target.value || null })}
            >
              <option value="">无</option>
              {(state.categories || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>

        {/* Subtasks */}
        <div className="detail-section">
          <div className="detail-section-title">子任务</div>
          {subtasks.length > 0 && (
            <ul className="subtask-list">
              {subtasks.map((s) => (
                <li key={s.id} className={`subtask-item ${s.completed ? 'done' : ''}`}>
                  <input
                    type="checkbox"
                    checked={s.completed}
                    onChange={() => toggleSubtask(s.id)}
                  />
                  <span className="subtask-text">{s.text}</span>
                  <button className="subtask-del" onClick={() => deleteSubtask(s.id)}>&#10005;</button>
                </li>
              ))}
            </ul>
          )}
          <div className="subtask-add-row">
            <input
              className="subtask-input"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={handleSubtaskKey}
              placeholder="添加子任务..."
            />
            <button className="subtask-add-btn" onClick={addSubtask}>+</button>
          </div>
        </div>

        {/* Notes */}
        <div className="detail-section">
          <div className="detail-section-title">备注</div>
          <textarea
            className="detail-notes"
            value={notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder="添加备注、地点、注意事项..."
            rows={4}
          />
        </div>

        {/* Footer */}
        <div className="detail-footer">
          {task.createdAt && (
            <span className="detail-created">
              创建于 {format(parseISO(task.createdAt), 'yyyy/MM/dd HH:mm')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

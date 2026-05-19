import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { v4 as uuidv4 } from 'uuid';
import { addDays, endOfWeek, startOfWeek, addWeeks, format } from 'date-fns';

const QUICK_PRESETS = [
  { key: 'today', label: '今天' },
  { key: 'tomorrow', label: '明天' },
  { key: 'thisWeek', label: '本周' },
  { key: 'nextWeek', label: '下周' },
];

function computeDate(preset) {
  const now = new Date();
  switch (preset) {
    case 'today':
      return now;
    case 'tomorrow':
      return addDays(now, 1);
    case 'thisWeek':
      return endOfWeek(now, { weekStartsOn: 1 });
    case 'nextWeek':
      return startOfWeek(addWeeks(now, 1), { weekStartsOn: 1 });
    default:
      return null;
  }
}

export default function TaskInput({ onAdd, onCancel }) {
  const { state } = useAppContext();
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState(state.settings.defaultCategoryId || 'cat-default');
  const [dueDate, setDueDate] = useState('');
  const [quickPreset, setQuickPreset] = useState(null);
  const [showDateInput, setShowDateInput] = useState(false);

  function handleQuickDate(preset) {
    if (quickPreset === preset) {
      setDueDate('');
      setQuickPreset(null);
      return;
    }
    const date = computeDate(preset);
    if (date) {
      setDueDate(date.toISOString());
      setQuickPreset(preset);
      setShowDateInput(false);
    }
  }

  function handleCustomDate(e) {
    const val = e.target.value;
    if (val) {
      setDueDate(new Date(val).toISOString());
      setQuickPreset('custom');
    } else {
      setDueDate('');
      setQuickPreset(null);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    const task = {
      id: uuidv4(),
      text: text.trim(),
      completed: false,
      categoryId,
      tagIds: [],
      dueDate: dueDate || null,
      createdAt: new Date().toISOString(),
      sortOrder: 0,
      notes: '',
    };

    onAdd(task);
    setText('');
    setDueDate('');
    setQuickPreset(null);
    setShowDateInput(false);
  }

  return (
    <form className="task-input-area" onSubmit={handleSubmit}>
      <div className="task-input-row">
        <input
          type="text"
          placeholder="添加新任务..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        <button type="submit">添加</button>
        {onCancel && (
          <button type="button" className="cancel-btn" onClick={onCancel}>取消</button>
        )}
      </div>
      <div className="task-meta-row">
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {(state.categories || []).map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <div className="date-quick-select">
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`date-preset ${quickPreset === p.key ? 'active' : ''}`}
              onClick={() => handleQuickDate(p.key)}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            className={`date-preset icon-only ${showDateInput ? 'active' : ''}`}
            onClick={() => setShowDateInput(!showDateInput)}
            title="自定义日期"
          >
            &#128197;
          </button>
        </div>
        {showDateInput && (
          <input
            type="date"
            className="date-custom-input"
            value={dueDate && quickPreset === 'custom' ? format(new Date(dueDate), 'yyyy-MM-dd') : ''}
            onChange={handleCustomDate}
          />
        )}
      </div>
    </form>
  );
}

import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { format, parseISO } from 'date-fns';

export default function QuickNotes() {
  const { state, dispatch } = useAppContext();
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  function addNote() {
    const trimmed = text.trim();
    if (!trimmed) return;
    const note = {
      id: 'n' + Date.now(),
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_QUICK_NOTE', payload: note });
    setText('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addNote();
    }
  }

  function deleteNote(id) {
    dispatch({ type: 'DELETE_QUICK_NOTE', payload: id });
  }

  const notes = state.quickNotes || [];

  return (
    <div className="quick-notes">
      <div className="quick-input-row">
        <textarea
          ref={inputRef}
          className="quick-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="记点什么..."
          rows={2}
        />
        <button className="quick-add-btn" onClick={addNote} disabled={!text.trim()}>
          记
        </button>
      </div>
      {notes.length === 0 ? (
        <div className="empty-state">暂无随手记</div>
      ) : (
        <div className="quick-list">
          {notes.map((note) => (
            <div key={note.id} className="quick-card">
              <span className="quick-text">{note.text}</span>
              <span className="quick-time">
                {format(parseISO(note.createdAt), 'MM/dd HH:mm')}
              </span>
              <button className="quick-del" onClick={() => deleteNote(note.id)}>
                &#10005;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

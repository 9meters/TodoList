import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAppContext } from '../context/AppContext';
import { format, isPast, parseISO } from 'date-fns';

export default function TaskItem({ task, onToggle, onDelete, onOpen }) {
  const { state } = useAppContext();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const category = (state.categories || []).find((c) => c.id === task.categoryId);
  const isOverdue = task.dueDate && !task.completed && isPast(parseISO(task.dueDate));
  const dueLabel = task.dueDate ? format(parseISO(task.dueDate), 'MM/dd') : null;
  const subtaskDone = task.subtasks?.length
    ? task.subtasks.filter((s) => s.completed).length + '/' + task.subtasks.length
    : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-item ${task.completed ? 'completed' : ''} ${isDragging ? 'dragging' : ''}`}
      onClick={() => onOpen(task.id)}
    >
      <span className="drag-handle" {...attributes} {...listeners}>
        &#9776;
      </span>
      <input
        type="checkbox"
        className="task-checkbox"
        checked={task.completed}
        onChange={(e) => { e.stopPropagation(); onToggle(task.id); }}
      />
      <span className="task-text">{task.text}</span>
      {category && (
        <span className="category-badge" style={{ background: category.color }}>
          {category.name}
        </span>
      )}
      {subtaskDone && (
        <span className="subtask-badge">{subtaskDone}</span>
      )}
      {dueLabel && (
        <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>{dueLabel}</span>
      )}
      <button
        className="task-delete"
        onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
      >
        &#10005;
      </button>
    </div>
  );
}

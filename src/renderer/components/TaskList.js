import React, { useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggle, onDelete, onReorder, onOpen }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event;
      if (active.id !== over?.id) {
        const oldIndex = tasks.findIndex((t) => t.id === active.id);
        const newIndex = tasks.findIndex((t) => t.id === over.id);
        onReorder(arrayMove(tasks, oldIndex, newIndex));
      }
    },
    [tasks, onReorder]
  );

  if (tasks.length === 0) {
    return (
      <div className="task-list">
        <div className="empty-state">暂无任务，在上方添加吧！</div>
      </div>
    );
  }

  return (
    <div className="task-list">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} onOpen={onOpen} />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}

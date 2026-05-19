import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function FilterBar({ setFilter, filterCategory, filterTag, showOverdueOnly }) {
  const { state } = useAppContext();

  return (
    <div className="filter-bar">
      <select
        value={filterCategory}
        onChange={(e) => setFilter('filterCategory', e.target.value)}
      >
        <option value="all">所有分类</option>
        {(state.categories || []).map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </select>
      <select
        value={filterTag}
        onChange={(e) => setFilter('filterTag', e.target.value)}
      >
        <option value="all">所有标签</option>
        {(state.tags || []).map((tag) => (
          <option key={tag.id} value={tag.id}>{tag.name}</option>
        ))}
      </select>
      <select
        value={showOverdueOnly ? 'overdue' : 'all-dates'}
        onChange={(e) => setFilter('showOverdueOnly', e.target.value === 'overdue')}
      >
        <option value="all-dates">所有状态</option>
        <option value="overdue">仅过期</option>
      </select>
    </div>
  );
}

import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function TitleBar({ onSettingsClick }) {
  const { state } = useAppContext();
  const title = state.settings?.title || '待办清单';

  return (
    <div className="titlebar">
      <span className="titlebar-title">{title}</span>
      <div className="titlebar-actions">
        <button className="macos-btn settings-btn" onClick={onSettingsClick} title="设置" />
        <button className="macos-btn min-btn" onClick={() => window.electronAPI?.minimize()} title="最小化" />
        <button className="macos-btn close-btn" onClick={() => window.electronAPI?.close()} title="关闭到托盘" />
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

const ACCENT_PRESETS = [
  { name: '暖琥珀', color: '#D4C0A0' },
  { name: '冷灰蓝', color: '#A0B4C8' },
  { name: '薄荷绿', color: '#A0C8B0' },
  { name: '玫瑰粉', color: '#D4A0B0' },
  { name: '紫罗兰', color: '#C0A0D4' },
];

function accentToSoft(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.15)`;
}

export default function SettingsPanel({ onClose, updateSettings }) {
  const { state } = useAppContext();
  const [theme, setTheme] = useState(state.settings.theme);
  const [opacity, setOpacity] = useState(state.settings.opacity);
  const [fontSize, setFontSize] = useState(state.settings.fontSize);
  const [title, setTitle] = useState(state.settings.title || '待办清单');
  const [accentColor, setAccentColor] = useState(state.settings.accentColor || '#D4C0A0');
  const [autoLaunch, setAutoLaunch] = useState(true);

  useEffect(() => {
    setTheme(state.settings.theme);
    setOpacity(state.settings.opacity);
    setFontSize(state.settings.fontSize);
    setTitle(state.settings.title || '待办清单');
    setAccentColor(state.settings.accentColor || '#D4C0A0');
  }, [state.settings]);

  useEffect(() => {
    if (window.electronAPI?.getAutoLaunch) {
      window.electronAPI.getAutoLaunch().then((r) => setAutoLaunch(r.enabled));
    }
  }, []);

  function handleThemeChange(newTheme) {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    updateSettings({ theme: newTheme });
  }

  function handleOpacityChange(newOpacity) {
    const val = parseFloat(newOpacity);
    setOpacity(val);
    document.documentElement.style.setProperty('--opacity', val);
    if (window.electronAPI) {
      window.electronAPI.setOpacity(val);
    }
    updateSettings({ opacity: val });
  }

  function handleFontSizeChange(newSize) {
    const val = parseInt(newSize, 10);
    setFontSize(val);
    document.documentElement.style.fontSize = val + 'px';
    updateSettings({ fontSize: val });
  }

  function handleTitleChange(newTitle) {
    setTitle(newTitle);
    updateSettings({ title: newTitle });
  }

  function handleAccentChange(color) {
    setAccentColor(color);
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-soft', accentToSoft(color));
    updateSettings({ accentColor: color });
  }

  function handleAutoLaunchChange(enable) {
    setAutoLaunch(enable);
    if (window.electronAPI?.toggleAutoLaunch) {
      window.electronAPI.toggleAutoLaunch(enable);
    }
  }

  return (
    <div className="settings-panel">
      <label>
        标题
        <input
          type="text"
          className="settings-title-input"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="待办清单"
          maxLength={20}
        />
      </label>

      <label>
        主题
        <select value={theme} onChange={(e) => handleThemeChange(e.target.value)}>
          <option value="dark">深色</option>
          <option value="light">浅色</option>
        </select>
      </label>

      <label>
        配色
        <div className="accent-presets">
          {ACCENT_PRESETS.map((p) => (
            <button
              key={p.color}
              className={`accent-dot ${accentColor === p.color ? 'active' : ''}`}
              style={{ background: p.color }}
              onClick={() => handleAccentChange(p.color)}
              title={p.name}
            />
          ))}
        </div>
      </label>

      <label>
        透明度: {Math.round(opacity * 100)}%
        <input
          type="range"
          min="0.3"
          max="1"
          step="0.01"
          value={opacity}
          onChange={(e) => handleOpacityChange(e.target.value)}
          onMouseUp={() => {
            if (window.electronAPI) {
              window.electronAPI.saveSettings({ ...state.settings, opacity, theme, fontSize, title, accentColor });
            }
          }}
        />
      </label>

      <label>
        字号: {fontSize}px
        <input
          type="range"
          min="12"
          max="20"
          step="1"
          value={fontSize}
          onChange={(e) => handleFontSizeChange(e.target.value)}
        />
      </label>

      <label className="auto-launch-label">
        <div className="auto-launch-row">
          <span>开机自启</span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={autoLaunch}
              onChange={(e) => handleAutoLaunchChange(e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <span className="auto-launch-hint">电脑启动时自动显示待办清单</span>
      </label>
    </div>
  );
}

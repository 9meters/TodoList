const fs = require('fs');
const path = require('path');

let _paths = null;
function getPaths() {
  if (_paths) return _paths;
  const electron = require('electron');
  const dataDir = path.join(electron.app.getPath('userData'), 'data');
  _paths = {
    dataDir,
    dataFile: path.join(dataDir, 'tasks.json'),
    settingsFile: path.join(dataDir, 'settings.json'),
  };
  return _paths;
}

const DEFAULT_DATA = {
  tasks: [],
  categories: [
    { id: 'cat-default', name: '通用', color: '#6B7280' },
    { id: 'cat-work', name: '工作', color: '#3B82F6' },
    { id: 'cat-personal', name: '个人', color: '#10B981' },
    { id: 'cat-urgent', name: '紧急', color: '#EF4444' },
  ],
  tags: [
    { id: 'tag-meeting', name: '会议', color: '#8B5CF6' },
    { id: 'tag-bug', name: '缺陷', color: '#F59E0B' },
  ],
};

const DEFAULT_SETTINGS = {
  theme: 'dark',
  opacity: 0.92,
  fontSize: 14,
  defaultCategoryId: 'cat-default',
};

function ensureDir() {
  const { dataDir } = getPaths();
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

function readData() {
  ensureDir();
  const { dataFile } = getPaths();
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(DEFAULT_DATA, null, 2));
    return DEFAULT_DATA;
  }
  return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
}

function writeData(data) {
  ensureDir();
  const { dataFile } = getPaths();
  if (fs.existsSync(dataFile)) {
    fs.copyFileSync(dataFile, dataFile + '.bak');
  }
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function readSettings() {
  ensureDir();
  const { settingsFile } = getPaths();
  if (!fs.existsSync(settingsFile)) {
    fs.writeFileSync(settingsFile, JSON.stringify(DEFAULT_SETTINGS, null, 2));
    return DEFAULT_SETTINGS;
  }
  return JSON.parse(fs.readFileSync(settingsFile, 'utf-8'));
}

function writeSettings(settings) {
  ensureDir();
  const { settingsFile } = getPaths();
  fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2));
}

module.exports = { readData, writeData, readSettings, writeSettings };

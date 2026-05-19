const electron = require('electron');
const path = require('path');

let tray = null;

function setupTray(mainWindow) {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'tray-icon.png');

  try {
    tray = new electron.Tray(electron.nativeImage.createFromPath(iconPath));
  } catch (_) {
    const emptyIcon = electron.nativeImage.createEmpty();
    tray = new electron.Tray(emptyIcon);
  }

  const contextMenu = electron.Menu.buildFromTemplate([
    {
      label: '显示/隐藏',
      click: () => {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        electron.app.quit();
      },
    },
  ]);

  tray.setToolTip('待办清单 (Alt+T 显示/隐藏)');
  tray.setContextMenu(contextMenu);

  // Toggle window on click (single click is the Windows convention)
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  return tray;
}

module.exports = { setupTray };

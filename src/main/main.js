const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs-extra');
const simpleGit = require('simple-git');

// 保持对窗口对象的全局引用
let mainWindow;

// 创建主窗口
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, '../preload/preload.js')
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  // 根据环境加载不同的URL
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 打开开发者工具（开发环境）
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // 当窗口关闭时
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 设置菜单
  createMenu();
}

// 创建应用菜单
function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '导入Git仓库',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            mainWindow.webContents.send('menu-import-repo');
          }
        },
        {
          label: '保存',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            mainWindow.webContents.send('menu-save');
          }
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectall', label: '全选' }
      ]
    },
    {
      label: 'Git',
      submenu: [
        {
          label: '提交更改',
          accelerator: 'CmdOrCtrl+Enter',
          click: () => {
            mainWindow.webContents.send('menu-git-commit');
          }
        },
        {
          label: '推送到远程',
          accelerator: 'CmdOrCtrl+Shift+P',
          click: () => {
            mainWindow.webContents.send('menu-git-push');
          }
        },
        {
          label: '拉取更新',
          accelerator: 'CmdOrCtrl+Shift+L',
          click: () => {
            mainWindow.webContents.send('menu-git-pull');
          }
        }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'forceReload', label: '强制重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '切换全屏' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: 'Markdown Git Editor',
              detail: '一个集成Git和Markdown编辑功能的桌面应用\n版本: 1.0.0'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// 当所有窗口关闭后退出应用（macOS除外）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 当应用被激活时（macOS）
app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// 应用准备就绪时创建窗口
app.whenReady().then(createWindow);

// IPC 事件处理
// 选择文件夹
ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// 克隆Git仓库
ipcMain.handle('clone-repo', async (event, repoUrl, localPath) => {
  try {
    const git = simpleGit();
    await git.clone(repoUrl, localPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 读取文件
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 写入文件
ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 获取目录结构
ipcMain.handle('get-directory-tree', async (event, rootPath) => {
  try {
    const buildTree = async (dirPath, relativePath = '') => {
      const items = [];
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        // 忽略隐藏文件和 node_modules
        if (entry.name.startsWith('.') || entry.name === 'node_modules') {
          continue;
        }
        
        const fullPath = path.join(dirPath, entry.name);
        const relPath = path.join(relativePath, entry.name);
        
        if (entry.isDirectory()) {
          const children = await buildTree(fullPath, relPath);
          items.push({
            name: entry.name,
            type: 'directory',
            path: fullPath,
            relativePath: relPath,
            children
          });
        } else if (entry.name.endsWith('.md')) {
          items.push({
            name: entry.name,
            type: 'file',
            path: fullPath,
            relativePath: relPath
          });
        }
      }
      
      return items.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'directory' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
    };
    
    const tree = await buildTree(rootPath);
    return { success: true, tree };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Git 状态
ipcMain.handle('git-status', async (event, repoPath) => {
  try {
    const git = simpleGit(repoPath);
    const status = await git.status();
    
    // 只返回可序列化的状态数据
    const serializableStatus = {
      current: status.current,
      tracking: status.tracking,
      ahead: status.ahead,
      behind: status.behind,
      created: status.created || [],
      deleted: status.deleted || [],
      modified: status.modified || [],
      renamed: status.renamed || [],
      not_added: status.not_added || [],
      conflicted: status.conflicted || [],
      staged: status.staged || [],
      files: status.files || []
    };
    
    return { success: true, status: serializableStatus };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Git 提交
ipcMain.handle('git-commit', async (event, repoPath, message) => {
  try {
    const git = simpleGit(repoPath);
    await git.add('.');
    await git.commit(message);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Git 推送
ipcMain.handle('git-push', async (event, repoPath) => {
  try {
    const git = simpleGit(repoPath);
    await git.push();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Git 拉取
ipcMain.handle('git-pull', async (event, repoPath) => {
  try {
    const git = simpleGit(repoPath);
    await git.pull();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Git 初始化本地仓库
ipcMain.handle('git-init', async (event, folderPath) => {
  try {
    const git = simpleGit(folderPath);
    await git.init();
    
    // 创建初始README.md文件
    const readmePath = path.join(folderPath, 'README.md');
    const projectName = path.basename(folderPath);
    const readmeContent = `# ${projectName}\n\n这是一个Markdown文档项目。\n\n## 开始使用\n\n在这里开始编写您的文档...\n`;
    await fs.writeFile(readmePath, readmeContent);
    
    // 初次提交
    await git.add('.');
    await git.commit('Initial commit: Add README.md');
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 添加远程仓库
ipcMain.handle('git-add-remote', async (event, folderPath, remoteUrl, remoteName = 'origin') => {
  try {
    const git = simpleGit(folderPath);
    await git.addRemote(remoteName, remoteUrl);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 创建文件夹
ipcMain.handle('create-folder', async (event, folderPath) => {
  try {
    await fs.ensureDir(folderPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 删除文件
ipcMain.handle('delete-file', async (event, filePath) => {
  try {
    const stats = await fs.stat(filePath);
    if (stats.isDirectory()) {
      await fs.remove(filePath);
    } else {
      await fs.unlink(filePath);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 重命名文件
ipcMain.handle('rename-file', async (event, oldPath, newPath) => {
  try {
    await fs.move(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
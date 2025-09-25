const { contextBridge, ipcRenderer } = require('electron')

// 向渲染进程暴露API
contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  createFolder: (folderPath) => ipcRenderer.invoke('create-folder', folderPath),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
  renameFile: (oldPath, newPath) => ipcRenderer.invoke('rename-file', oldPath, newPath),
  
  // 目录操作
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  getDirectoryTree: (rootPath) => ipcRenderer.invoke('get-directory-tree', rootPath),
  
  // Git操作
  cloneRepo: (repoUrl, localPath) => ipcRenderer.invoke('clone-repo', repoUrl, localPath),
  gitStatus: (repoPath) => ipcRenderer.invoke('git-status', repoPath),
  gitCommit: (repoPath, message) => ipcRenderer.invoke('git-commit', repoPath, message),
  gitPush: (repoPath) => ipcRenderer.invoke('git-push', repoPath),
  gitPull: (repoPath) => ipcRenderer.invoke('git-pull', repoPath),
  gitInit: (folderPath) => ipcRenderer.invoke('git-init', folderPath),
  gitAddRemote: (folderPath, remoteUrl, remoteName) => ipcRenderer.invoke('git-add-remote', folderPath, remoteUrl, remoteName),
  
  // 菜单事件监听
  onMenuImportRepo: (callback) => {
    ipcRenderer.on('menu-import-repo', callback)
    return () => ipcRenderer.removeListener('menu-import-repo', callback)
  },
  
  onMenuSave: (callback) => {
    ipcRenderer.on('menu-save', callback)
    return () => ipcRenderer.removeListener('menu-save', callback)
  },
  
  onMenuGitCommit: (callback) => {
    ipcRenderer.on('menu-git-commit', callback)
    return () => ipcRenderer.removeListener('menu-git-commit', callback)
  },
  
  onMenuGitPush: (callback) => {
    ipcRenderer.on('menu-git-push', callback)
    return () => ipcRenderer.removeListener('menu-git-push', callback)
  },
  
  onMenuGitPull: (callback) => {
    ipcRenderer.on('menu-git-pull', callback)
    return () => ipcRenderer.removeListener('menu-git-pull', callback)
  },
  
  // 移除事件监听器
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
})
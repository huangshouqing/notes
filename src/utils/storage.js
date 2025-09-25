/**
 * 本地存储工具
 */

const STORAGE_KEYS = {
  RECENT_FOLDERS: 'recent_folders',
  LAST_OPENED: 'last_opened',
  USER_PREFERENCES: 'user_preferences'
}

/**
 * 获取最近打开的文件夹列表
 * @returns {Array} 最近打开的文件夹列表
 */
export function getRecentFolders() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.RECENT_FOLDERS)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('获取最近文件夹失败:', error)
    return []
  }
}

/**
 * 添加最近打开的文件夹
 * @param {Object} folderInfo - 文件夹信息
 * @param {string} folderInfo.name - 文件夹名称
 * @param {string} folderInfo.path - 文件夹路径
 * @param {string} folderInfo.type - 类型 ('git' | 'local')
 * @param {string} [folderInfo.url] - Git仓库URL（如果是Git类型）
 */
export function addRecentFolder(folderInfo) {
  try {
    const recentFolders = getRecentFolders()
    
    // 移除已存在的相同路径
    const filteredFolders = recentFolders.filter(folder => folder.path !== folderInfo.path)
    
    // 添加到开头
    const newFolder = {
      ...folderInfo,
      lastOpened: Date.now()
    }
    
    filteredFolders.unshift(newFolder)
    
    // 只保留最近10个
    const limitedFolders = filteredFolders.slice(0, 10)
    
    localStorage.setItem(STORAGE_KEYS.RECENT_FOLDERS, JSON.stringify(limitedFolders))
  } catch (error) {
    console.error('保存最近文件夹失败:', error)
  }
}

/**
 * 移除最近打开的文件夹
 * @param {string} path - 文件夹路径
 */
export function removeRecentFolder(path) {
  try {
    const recentFolders = getRecentFolders()
    const filteredFolders = recentFolders.filter(folder => folder.path !== path)
    localStorage.setItem(STORAGE_KEYS.RECENT_FOLDERS, JSON.stringify(filteredFolders))
  } catch (error) {
    console.error('删除最近文件夹失败:', error)
  }
}

/**
 * 清空最近打开的文件夹
 */
export function clearRecentFolders() {
  try {
    localStorage.removeItem(STORAGE_KEYS.RECENT_FOLDERS)
  } catch (error) {
    console.error('清空最近文件夹失败:', error)
  }
}

/**
 * 获取最后打开的文件夹
 * @returns {Object|null} 最后打开的文件夹信息
 */
export function getLastOpened() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.LAST_OPENED)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error('获取最后打开文件夹失败:', error)
    return null
  }
}

/**
 * 设置最后打开的文件夹
 * @param {Object} folderInfo - 文件夹信息
 */
export function setLastOpened(folderInfo) {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_OPENED, JSON.stringify(folderInfo))
  } catch (error) {
    console.error('保存最后打开文件夹失败:', error)
  }
}

/**
 * 获取用户偏好设置
 * @returns {Object} 用户偏好设置
 */
export function getUserPreferences() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)
    return stored ? JSON.parse(stored) : {
      theme: 'light',
      autoSave: true,
      previewMode: 'side'
    }
  } catch (error) {
    console.error('获取用户偏好失败:', error)
    return {
      theme: 'light',
      autoSave: true,
      previewMode: 'side'
    }
  }
}

/**
 * 保存用户偏好设置
 * @param {Object} preferences - 偏好设置
 */
export function setUserPreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences))
  } catch (error) {
    console.error('保存用户偏好失败:', error)
  }
}
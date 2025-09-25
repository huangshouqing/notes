<template>
  <div id="app" class="app-container">
    <!-- Electron 拖拽区域 -->
    <div class="app-drag-region"></div>
    
    <!-- 工具栏 -->
    <ToolBar 
      @create-project="handleCreateProject"
      @import-repo="handleImportRepo"
      @select-folder="handleSelectFolder"
      @save-file="handleSaveFile"
      :has-active-file="!!currentFile"
    />

    <!-- 主容器 -->
    <div class="main-container">
      <!-- 侧边栏 -->
      <SideBar 
        :file-tree="fileTree"
        :current-file="currentFile"
        :has-repo="isGitRepo"
        :has-changes="changedFiles.length > 0"
        :change-count="changedFiles.length"
        :modified-files="modifiedFiles"
        @select-file="handleSelectFile"
        @new-file="handleNewFile"
        @new-folder="handleNewFolder"
        @delete-file="handleDeleteFile"
        @rename-file="handleRenameFile"
        @new-file-in-folder="handleNewFileInFolder"
        @new-folder-in-folder="handleNewFolderInFolder"
        @git-pull="handleGitPull"
        @git-commit="handleGitCommit"
        @git-push="handleGitPush"
      />

      <!-- 编辑区域 -->
      <div class="editor-area">
        <EditorTabs 
          :tabs="openTabs"
          :active-tab="activeTab"
          @select-tab="handleSelectTab"
          @close-tab="handleCloseTab"
        />

        <!-- 编辑器和预览 -->
        <div class="editor-container">
          <MarkdownEditor
            v-if="currentFile"
            :file="currentFile"
            :content="currentContent"
            :preview-visible="previewVisible"
            @content-change="handleContentChange"
            @toggle-preview="handleTogglePreview"
            @save-file="handleSaveFile"
          />
          <WelcomeScreen 
            v-else 
            :recent-folders="recentFolders"
            @import-repo="handleImportRepo" 
            @select-folder="handleSelectFolder"
            @open-recent="handleOpenRecentFolder"
          />
        </div>
      </div>
    </div>

    <!-- 状态栏 -->
    <StatusBar 
      :git-status="gitStatus"
      :file-status="fileStatus"
      :cursor-info="cursorInfo"
      :word-count="wordCount"
    />

    <!-- 对话框 -->
    <CreateProjectDialog
      v-model:visible="createProjectDialogVisible"
      @project-created="handleProjectCreated"
    />
    
    <ImportDialog 
      v-model:visible="importDialogVisible"
      @import-success="handleImportSuccess"
    />
    
    <CommitDialog
      v-model:visible="commitDialogVisible"
      :changed-files="changedFiles"
      @commit-success="handleCommitSuccess"
    />
    
    <CreateDialog
      v-model:visible="createDialogVisible"
      :is-folder="createDialogIsFolder"
      @confirm="handleCreateConfirm"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useAppStore } from './stores/app'
import { addRecentFolder, getRecentFolders, setLastOpened, getLastOpened } from './utils/storage'

// 组件导入
import ToolBar from './components/ToolBar.vue'
import SideBar from './components/SideBar.vue'
import EditorTabs from './components/EditorTabs.vue'
import MarkdownEditor from './components/MarkdownEditor.vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import StatusBar from './components/StatusBar.vue'
import CreateProjectDialog from './components/CreateProjectDialog.vue'
import ImportDialog from './components/ImportDialog.vue'
import CommitDialog from './components/CommitDialog.vue'
import CreateDialog from './components/CreateDialog.vue'

// Store
const appStore = useAppStore()

// 响应式数据
const fileTree = ref([])
const currentFile = ref(null)
const currentContent = ref('')
const openTabs = ref([])
const activeTab = ref(null)
const previewVisible = ref(true)
const gitStatus = ref(null)
const fileStatus = ref('就绪')
const cursorInfo = ref({ line: 1, column: 1 })
const wordCount = ref(0)
const createProjectDialogVisible = ref(false)
const importDialogVisible = ref(false)
const commitDialogVisible = ref(false)
const createDialogVisible = ref(false)
const createDialogIsFolder = ref(false)
const createTargetPath = ref('') // 目标文件夹路径
const changedFiles = ref([])
const recentFolders = ref([])
const isGitRepo = ref(false)
const modifiedFiles = ref(new Set()) // 跟踪修改的文件路径

// 事件处理
const handleCreateProject = () => {
  createProjectDialogVisible.value = true
}

const handleImportRepo = () => {
  importDialogVisible.value = true
}

const handleSelectFolder = async () => {
  try {
    const result = await window.electronAPI.selectDirectory()
    if (result) {
      const folderName = result.split('/').pop() || '本地文件夹'
      appStore.setRepoPath(result)
      appStore.setRepoName(folderName)
      
      // 这是本地文件夹，不是Git仓库
      isGitRepo.value = false
      
      // 记录到最近打开
      const folderInfo = {
        name: folderName,
        path: result,
        type: 'local'
      }
      addRecentFolder(folderInfo)
      setLastOpened(folderInfo)
      loadRecentFolders()
      
      handleRefreshTree()
      fileStatus.value = '文件夹已选择'
    }
  } catch (error) {
    console.error('选择文件夹失败:', error)
    fileStatus.value = '选择文件夹失败'
  }
}

const handleGitCommit = () => {
  if (!appStore.repoPath) return
  updateGitStatus()
  commitDialogVisible.value = true
}

const handleGitPush = async () => {
  if (!appStore.repoPath) return
  
  try {
    fileStatus.value = '推送中...'
    const result = await window.electronAPI.gitPush(appStore.repoPath)
    if (result.success) {
      fileStatus.value = '推送成功'
      updateGitStatus()
    } else {
      fileStatus.value = '推送失败'
    }
  } catch (error) {
    console.error('Git push 失败:', error)
    fileStatus.value = '推送失败'
  }
}

const handleGitPull = async () => {
  if (!appStore.repoPath) return
  
  try {
    fileStatus.value = '拉取中...'
    const result = await window.electronAPI.gitPull(appStore.repoPath)
    if (result.success) {
      fileStatus.value = '拉取成功'
      await handleRefreshTree()
      updateGitStatus()
    } else {
      fileStatus.value = '拉取失败'
    }
  } catch (error) {
    console.error('Git pull 失败:', error)
    fileStatus.value = '拉取失败'
  }
}

const handleSaveFile = async () => {
  if (!currentFile.value) return
  
  try {
    const result = await window.electronAPI.writeFile(currentFile.value.path, currentContent.value)
    if (result.success) {
      // 重置修改状态
      if (activeTab.value) {
        const tab = openTabs.value.find(t => t.id === activeTab.value)
        if (tab) {
          tab.modified = false
        }
      }
      
      // 从修改文件列表中移除（清除文件树高亮）
      if (currentFile.value) {
        modifiedFiles.value.delete(currentFile.value.path)
      }
      
      fileStatus.value = '已保存'
      setTimeout(() => {
        fileStatus.value = '就绪'
      }, 2000)
    }
  } catch (error) {
    console.error('保存文件失败:', error)
    fileStatus.value = '保存失败'
  }
}

const handleSelectFile = async (file) => {
  try {
    const result = await window.electronAPI.readFile(file.path)
    if (result.success) {
      currentFile.value = file
      currentContent.value = result.content
      
      // 添加到标签页
      const existingTab = openTabs.value.find(tab => tab.path === file.path)
      if (!existingTab) {
        openTabs.value.push({
          id: file.path,
          name: file.name,
          path: file.path,
          modified: false
        })
      }
      activeTab.value = file.path
      
      updateWordCount()
    }
  } catch (error) {
    console.error('读取文件失败:', error)
    fileStatus.value = '读取文件失败'
  }
}

const handleRefreshTree = async () => {
  if (!appStore.repoPath) return
  
  try {
    const result = await window.electronAPI.getDirectoryTree(appStore.repoPath)
    if (result.success) {
      fileTree.value = result.tree
    }
  } catch (error) {
    console.error('刷新文件树失败:', error)
  }
}

const handleSelectTab = (tabId) => {
  activeTab.value = tabId
  const tab = openTabs.value.find(t => t.id === tabId)
  if (tab) {
    handleSelectFile({ path: tab.path, name: tab.name })
  }
}

const handleCloseTab = (tabId) => {
  const index = openTabs.value.findIndex(tab => tab.id === tabId)
  if (index > -1) {
    openTabs.value.splice(index, 1)
    
    if (activeTab.value === tabId) {
      if (openTabs.value.length > 0) {
        const newActiveIndex = index > 0 ? index - 1 : 0
        activeTab.value = openTabs.value[newActiveIndex].id
        handleSelectFile({
          path: openTabs.value[newActiveIndex].path,
          name: openTabs.value[newActiveIndex].name
        })
      } else {
        activeTab.value = null
        currentFile.value = null
        currentContent.value = ''
      }
    }
  }
}

const handleContentChange = (content) => {
  currentContent.value = content
  updateWordCount()
  
  // 标记标签页为已修改
  if (activeTab.value) {
    const tab = openTabs.value.find(t => t.id === activeTab.value)
    if (tab) {
      tab.modified = true
    }
  }
  
  // 添加到修改文件列表（用于文件树高亮）
  if (currentFile.value) {
    modifiedFiles.value.add(currentFile.value.path)
  }
  
  fileStatus.value = '已修改'
}

const handleTogglePreview = () => {
  previewVisible.value = !previewVisible.value
}

const handleProjectCreated = (projectData) => {
  appStore.setRepoPath(projectData.path)
  appStore.setRepoName(projectData.name)
  
  // 设置是否为Git仓库
  isGitRepo.value = projectData.type === 'git'
  
  // 记录到最近打开
  const folderInfo = {
    name: projectData.name,
    path: projectData.path,
    type: projectData.type,
    url: projectData.url
  }
  addRecentFolder(folderInfo)
  setLastOpened(folderInfo)
  loadRecentFolders()
  
  handleRefreshTree()
  if (projectData.type === 'git') {
    updateGitStatus()
  }
  fileStatus.value = '项目创建成功'
}

const handleImportSuccess = (repoData) => {
  appStore.setRepoPath(repoData.path)
  appStore.setRepoName(repoData.name)
  
  // 这是Git仓库
  isGitRepo.value = true
  
  // 记录到最近打开
  const folderInfo = {
    name: repoData.name,
    path: repoData.path,
    type: 'git',
    url: repoData.url
  }
  addRecentFolder(folderInfo)
  setLastOpened(folderInfo)
  loadRecentFolders()
  
  handleRefreshTree()
  updateGitStatus()
}

const handleCommitSuccess = () => {
  updateGitStatus()
  // 重置所有标签页的修改状态
  openTabs.value.forEach(tab => {
    tab.modified = false
  })
}

const updateGitStatus = async () => {
  if (!appStore.repoPath) return
  
  try {
    const result = await window.electronAPI.gitStatus(appStore.repoPath)
    if (result.success) {
      gitStatus.value = result.status
      changedFiles.value = [
        ...result.status.modified,
        ...result.status.not_added,
        ...result.status.created,
        ...result.status.deleted
      ]
    }
  } catch (error) {
    console.error('获取Git状态失败:', error)
  }
}

const updateWordCount = () => {
  wordCount.value = currentContent.value.length
}

// 加载最近文件夹
const loadRecentFolders = () => {
  recentFolders.value = getRecentFolders()
}

// 新建文件
const handleNewFile = () => {
  if (!appStore.repoPath) return
  createTargetPath.value = appStore.repoPath
  createDialogIsFolder.value = false
  createDialogVisible.value = true
}

// 新建文件夹
const handleNewFolder = () => {
  if (!appStore.repoPath) return
  createTargetPath.value = appStore.repoPath
  createDialogIsFolder.value = true
  createDialogVisible.value = true
}

// 在指定文件夹中新建文件
const handleNewFileInFolder = (folderPath) => {
  createTargetPath.value = folderPath
  createDialogIsFolder.value = false
  createDialogVisible.value = true
}

// 在指定文件夹中新建文件夹
const handleNewFolderInFolder = (folderPath) => {
  createTargetPath.value = folderPath
  createDialogIsFolder.value = true
  createDialogVisible.value = true
}

// 处理创建确认
const handleCreateConfirm = async (data) => {
  if (!createTargetPath.value) return
  
  try {
    if (data.isFolder) {
      // 创建文件夹
      const folderPath = `${createTargetPath.value}/${data.name}`
      const result = await window.electronAPI.createFolder(folderPath)
      
      if (result.success) {
        await handleRefreshTree()
        fileStatus.value = '文件夹已创建'
      } else {
        fileStatus.value = '创建文件夹失败'
        console.error('创建文件夹失败:', result.error)
      }
    } else {
      // 创建文件
      const filePath = `${createTargetPath.value}/${data.name}`
      let content = ''
      
      // 根据文件类型生成默认内容
      if (data.name.endsWith('.md')) {
        const title = data.name.replace('.md', '')
        content = `# ${title}\n\n开始编写内容...`
      } else if (data.name.endsWith('.js')) {
        content = `// ${data.name}\n\nconsole.log('Hello World');`
      } else if (data.name.endsWith('.json')) {
        content = `{\n  "name": "${data.name.replace('.json', '')}"\n}`
      } else {
        content = `// ${data.name}\n\n`
      }
      
      const result = await window.electronAPI.writeFile(filePath, content)
      
      if (result.success) {
        await handleRefreshTree()
        fileStatus.value = '文件已创建'
        
        // 自动打开新创建的文件（如果是markdown文件）
        if (data.name.endsWith('.md')) {
          const newFile = {
            name: data.name,
            path: filePath,
            type: 'file'
          }
          await handleSelectFile(newFile)
        }
      } else {
        fileStatus.value = '创建文件失败'
        console.error('创建文件失败:', result.error)
      }
    }
  } catch (error) {
    console.error('创建失败:', error)
    fileStatus.value = data.isFolder ? '创建文件夹失败' : '创建文件失败'
  }
  
  // 清理目标路径
  createTargetPath.value = ''
}

// 删除文件
const handleDeleteFile = async (filePath) => {
  if (!confirm('确定要删除这个文件吗？')) return
  
  try {
    const result = await window.electronAPI.deleteFile(filePath)
    
    if (result.success) {
      // 如果删除的是当前文件，关闭它
      if (currentFile.value && currentFile.value.path === filePath) {
        const tabIndex = openTabs.value.findIndex(tab => tab.path === filePath)
        if (tabIndex > -1) {
          handleCloseTab(openTabs.value[tabIndex].id)
        }
      }
      
      handleRefreshTree()
      fileStatus.value = '文件已删除'
    }
  } catch (error) {
    console.error('删除文件失败:', error)
    fileStatus.value = '删除文件失败'
  }
}

// 重命名文件
const handleRenameFile = async (oldPath) => {
  const oldName = oldPath.split('/').pop()
  const newName = prompt('请输入新的文件名:', oldName)
  if (!newName || newName === oldName) return
  
  const newPath = oldPath.replace(oldName, newName)
  
  try {
    const result = await window.electronAPI.renameFile(oldPath, newPath)
    
    if (result.success) {
      // 更新打开的标签页
      const tab = openTabs.value.find(t => t.path === oldPath)
      if (tab) {
        tab.path = newPath
        tab.name = newName
        if (currentFile.value && currentFile.value.path === oldPath) {
          currentFile.value = { name: newName, path: newPath }
        }
      }
      
      handleRefreshTree()
      fileStatus.value = '文件已重命名'
    }
  } catch (error) {
    console.error('重命名文件失败:', error)
    fileStatus.value = '重命名文件失败'
  }
}

// 打开最近文件夹
const handleOpenRecentFolder = (folderInfo) => {
  appStore.setRepoPath(folderInfo.path)
  appStore.setRepoName(folderInfo.name)
  
  // 设置是否为Git仓库
  isGitRepo.value = folderInfo.type === 'git'
  
  // 更新最近打开记录
  addRecentFolder(folderInfo)
  setLastOpened(folderInfo)
  loadRecentFolders()
  
  handleRefreshTree()
  if (folderInfo.type === 'git') {
    updateGitStatus()
  }
  fileStatus.value = '已打开 ' + folderInfo.name
}

// 生命周期
onMounted(() => {
  // 加载最近文件夹
  loadRecentFolders()
  
  // 监听菜单事件
  window.electronAPI?.onMenuSave(() => {
    handleSaveFile()
  })
})

// 监听器
watch(currentContent, () => {
  updateWordCount()
})
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border-radius: 0;
  overflow: hidden;
  padding-top: 32px; /* 为标题栏预留空间 */
}

.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  margin: 8px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.editor-area {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  overflow: hidden;
  margin: 8px 8px 8px 0;
}

.editor-container {
  flex: 1;
  display: flex;
  overflow: hidden;
  border-radius: 8px;
}

/* 为开发模式添加特殊样式 */
@media (prefers-color-scheme: dark) {
  .app-container {
    background: rgba(30, 30, 30, 0.9);
  }
  
  .main-container {
    background: rgba(40, 40, 40, 0.9);
  }
  
  .editor-area {
    background: rgba(50, 50, 50, 0.8);
  }
}
</style>
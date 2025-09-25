<template>
  <div v-if="visible" class="dialog-overlay" @click="closeDialog">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>创建新项目</h3>
        <button class="close-btn" @click="closeDialog">×</button>
      </div>
      
      <div class="dialog-body">
        <div class="form-group">
          <label>项目名称</label>
          <input 
            v-model="projectName"
            type="text"
            placeholder="输入项目名称"
            :disabled="isCreating"
            @keyup.enter="createProject"
          />
        </div>
        
        <div class="form-group">
          <label>保存位置</label>
          <div class="path-input-group">
            <input 
              v-model="parentPath"
              type="text"
              placeholder="选择项目保存位置"
              readonly
              :disabled="isCreating"
            />
            <button 
              class="btn-secondary"
              @click="selectPath"
              :disabled="isCreating"
            >
              选择
            </button>
          </div>
        </div>
        
        <div class="form-group">
          <label>
            <input 
              v-model="initGit"
              type="checkbox"
              :disabled="isCreating"
            />
            初始化Git仓库
          </label>
        </div>
        
        <div v-if="initGit" class="form-group">
          <label>远程仓库地址 (可选)</label>
          <input 
            v-model="remoteUrl"
            type="text"
            placeholder="https://github.com/username/repo.git"
            :disabled="isCreating"
          />
        </div>
        
        <div v-if="statusMessage" class="status-message" :class="statusType">
          {{ statusMessage }}
        </div>
      </div>
      
      <div class="dialog-footer">
        <button 
          class="btn-secondary"
          @click="closeDialog"
          :disabled="isCreating"
        >
          取消
        </button>
        <button 
          class="btn-primary create-btn"
          :class="{ 'creating': isCreating }"
          @click="createProject"
          :disabled="!canCreate || isCreating"
        >
          <span v-if="isCreating" class="loading-spinner"></span>
          {{ isCreating ? '正在创建...' : '创建项目' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['update:visible', 'project-created'])

// 响应式数据
const projectName = ref('')
const parentPath = ref('')
const initGit = ref(true)
const remoteUrl = ref('')
const isCreating = ref(false)
const statusMessage = ref('')
const statusType = ref('info')

// 计算属性
const canCreate = computed(() => {
  return projectName.value.trim() && parentPath.value.trim()
})

// 方法
const closeDialog = () => {
  if (!isCreating.value) {
    emit('update:visible', false)
    resetForm()
  }
}

const resetForm = () => {
  projectName.value = ''
  parentPath.value = ''
  remoteUrl.value = ''
  statusMessage.value = ''
  statusType.value = 'info'
}

const selectPath = async () => {
  try {
    const result = await window.electronAPI.selectDirectory()
    if (result) {
      parentPath.value = result
    }
  } catch (error) {
    console.error('选择路径失败:', error)
    showStatus('选择路径失败', 'error')
  }
}

const showStatus = (message, type = 'info') => {
  statusMessage.value = message
  statusType.value = type
}

const createProject = async () => {
  if (!canCreate.value || isCreating.value) return
  
  isCreating.value = true
  showStatus('正在创建项目...', 'info')
  
  try {
    const projectPath = `${parentPath.value}/${projectName.value}`
    
    // 1. 创建项目文件夹
    const createFolderResult = await window.electronAPI.createFolder(projectPath)
    if (!createFolderResult.success) {
      throw new Error(createFolderResult.error || '创建文件夹失败')
    }
    
    let isGitRepo = false
    
    // 2. 如果选择初始化Git，则初始化仓库
    if (initGit.value) {
      showStatus('正在初始化Git仓库...', 'info')
      const gitInitResult = await window.electronAPI.gitInit(projectPath)
      if (gitInitResult.success) {
        isGitRepo = true
        
        // 3. 如果提供了远程仓库地址，添加远程仓库
        if (remoteUrl.value.trim()) {
          showStatus('正在添加远程仓库...', 'info')
          const addRemoteResult = await window.electronAPI.gitAddRemote(
            projectPath, 
            remoteUrl.value.trim()
          )
          if (!addRemoteResult.success) {
            console.warn('添加远程仓库失败:', addRemoteResult.error)
            showStatus('项目已创建，但添加远程仓库失败', 'warning')
          }
        }
      } else {
        console.warn('Git初始化失败:', gitInitResult.error)
        showStatus('项目已创建，但Git初始化失败', 'warning')
      }
    }
    
    showStatus('项目创建成功！', 'success')
    
    // 4. 通知父组件项目创建成功
    emit('project-created', {
      name: projectName.value,
      path: projectPath,
      type: isGitRepo ? 'git' : 'local',
      url: remoteUrl.value.trim() || undefined
    })
    
    // 延迟关闭对话框
    setTimeout(() => {
      closeDialog()
    }, 1000)
    
  } catch (error) {
    console.error('创建项目失败:', error)
    showStatus('创建项目失败: ' + error.message, 'error')
  } finally {
    isCreating.value = false
  }
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: white;
  border-radius: 12px;
  width: 500px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.dialog-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f1f5f9;
  color: #334155;
}

.dialog-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.form-group input[type="text"] {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.form-group input[type="text"]:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group input[type="text"]:disabled {
  background: #f9fafb;
  color: #6b7280;
}

.path-input-group {
  display: flex;
  gap: 8px;
}

.path-input-group input {
  flex: 1;
}

.form-group label input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
}

.status-message {
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 16px;
}

.status-message.info {
  background: #dbeafe;
  color: #1e40af;
  border: 1px solid #93c5fd;
}

.status-message.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.status-message.warning {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
}

.status-message.error {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fca5a5;
}

.dialog-footer {
  padding: 20px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-primary, .btn-secondary {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
}

.btn-primary:disabled {
  background: #d1d5db;
  border-color: #d1d5db;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #374151;
  border-color: #d1d5db;
}

.btn-secondary:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.create-btn.creating {
  position: relative;
}

.loading-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 8px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
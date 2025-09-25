<template>
  <div v-if="visible" class="dialog-overlay" @click="closeDialog">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>导入Git仓库</h3>
        <button class="close-btn" @click="closeDialog">×</button>
      </div>
      
      <div class="dialog-body">
        <div class="form-group">
          <label for="repoUrl">仓库URL</label>
          <input
            id="repoUrl"
            v-model="repoUrl"
            type="text"
            placeholder="https://github.com/user/repo.git 或 https://gitee.com/user/repo.git"
            :disabled="isImporting"
            @input="validateForm"
          >
          <small>支持GitHub、Gitee等Git托管平台</small>
        </div>

        <div class="form-group">
          <label for="localPath">本地路径</label>
          <div class="path-input-group">
            <input
              id="localPath"
              v-model="localPath"
              type="text"
              placeholder="选择本地存储路径"
              readonly
              :disabled="isImporting"
            >
            <button 
              class="btn-secondary" 
              @click="selectPath"
              :disabled="isImporting"
            >
              选择
            </button>
          </div>
        </div>

        <div v-if="statusMessage" class="status-message" :class="statusType">
          {{ statusMessage }}
        </div>
      </div>

      <div class="dialog-footer">
        <button 
          class="btn-secondary"
          @click="closeDialog"
          :disabled="isImporting"
        >
          取消
        </button>
        <button 
          class="btn-primary import-btn" 
          :class="{ 'importing': isImporting }"
          @click="handleImport"
          :disabled="!canImport || isImporting"
        >
          <span v-if="isImporting" class="loading-spinner"></span>
          {{ isImporting ? '正在导入...' : '开始导入' }}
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
const emit = defineEmits(['update:visible', 'import-success'])

// 响应式数据
const repoUrl = ref('')
const localPath = ref('')
const isImporting = ref(false)
const statusMessage = ref('')
const statusType = ref('info')

// 计算属性
const canImport = computed(() => {
  return repoUrl.value.trim() && localPath.value.trim() && !isImporting.value
})

// 方法
const closeDialog = () => {
  if (!isImporting.value) {
    emit('update:visible', false)
    resetForm()
  }
}

const resetForm = () => {
  repoUrl.value = ''
  localPath.value = ''
  statusMessage.value = ''
  statusType.value = 'info'
}

const validateForm = () => {
  // 基本URL验证
  if (repoUrl.value && !isValidGitUrl(repoUrl.value)) {
    showStatus('请输入有效的Git仓库URL', 'error')
    return false
  }
  return true
}

const isValidGitUrl = (url) => {
  const gitUrlPattern = /^https?:\/\/.+\.git$|^git@.+:.+\.git$/
  return gitUrlPattern.test(url)
}

const showStatus = (message, type = 'info') => {
  statusMessage.value = message
  statusType.value = type
}

const selectPath = async () => {
  try {
    const result = await window.electronAPI.selectDirectory()
    if (result) {
      localPath.value = result
      showStatus('路径选择成功', 'success')
    }
  } catch (error) {
    console.error('选择路径失败:', error)
    showStatus('选择路径失败', 'error')
  }
}

const handleImport = async () => {
  if (!validateForm() || !canImport.value) return
  
  isImporting.value = true
  showStatus('正在克隆仓库...', 'info')
  
  try {
    const result = await window.electronAPI.cloneRepo(
      repoUrl.value.trim(), 
      localPath.value.trim()
    )
    
    if (result.success) {
      showStatus('导入成功！', 'success')
      
      // 提取仓库名称
      const repoName = repoUrl.value.split('/').pop().replace('.git', '')
      const repoPath = `${localPath.value}/${repoName}`
      
      // 通知父组件导入成功
      emit('import-success', {
        name: repoName,
        path: repoPath,
        url: repoUrl.value
      })
      
      // 延迟关闭对话框
      setTimeout(() => {
        closeDialog()
      }, 1000)
    } else {
      showStatus('导入失败: ' + (result.error || '未知错误'), 'error')
    }
  } catch (error) {
    console.error('导入失败:', error)
    showStatus('导入失败: ' + error.message, 'error')
  } finally {
    isImporting.value = false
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

.dialog-footer {
  padding: 20px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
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

.form-group small {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
}

.path-input-group {
  display: flex;
  gap: 8px;
}

.path-input-group input {
  flex: 1;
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

.import-btn.importing {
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
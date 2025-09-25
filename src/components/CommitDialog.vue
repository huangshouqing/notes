<template>
  <div v-if="visible" class="dialog-overlay" @click="closeDialog">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>提交更改</h3>
        <button class="close-btn" @click="closeDialog">×</button>
      </div>

      <div class="dialog-body">
        <div class="form-group">
          <label for="commitMessage">提交信息</label>
          <textarea
            id="commitMessage"
            v-model="commitMessage"
            placeholder="描述你的更改..."
            rows="4"
            :disabled="isCommitting"
            @input="validateMessage"
          ></textarea>
          <small v-if="commitMessage.length > 0">{{ commitMessage.length }} 字符</small>
        </div>

        <div v-if="changedFiles.length > 0" class="changed-files">
          <h4>更改的文件 ({{ changedFiles.length }}):</h4>
          <div class="file-list">
            <div
              v-for="file in changedFiles"
              :key="file"
              class="file-item"
            >
              <span class="file-status" :class="getFileStatusClass(file)">
                <component :is="getFileStatusIcon(file)" size="14" />
              </span>
              <span class="file-path">{{ file }}</span>
            </div>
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
          :disabled="isCommitting"
        >
          取消
        </button>
        <button 
          class="btn-primary commit-btn" 
          :class="{ 'committing': isCommitting }"
          @click="handleCommit"
          :disabled="!canCommit || isCommitting"
        >
          <span v-if="isCommitting" class="loading-spinner"></span>
          {{ isCommitting ? '提交中...' : '提交' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { 
  FileTextIcon, 
  FilePlusIcon, 
  FileMinusIcon, 
  FileEditIcon,
  GitCommitIcon 
} from 'lucide-vue-next'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  changedFiles: {
    type: Array,
    default: () => []
  }
})

// Emits
const emit = defineEmits(['update:visible', 'commit-success'])

// Store
const appStore = useAppStore()

// 响应式数据
const commitMessage = ref('')
const isCommitting = ref(false)
const statusMessage = ref('')
const statusType = ref('info')

// 计算属性
const canCommit = computed(() => {
  return commitMessage.value.trim().length > 0 && 
         props.changedFiles.length > 0 && 
         !isCommitting.value
})

// 方法
const closeDialog = () => {
  if (!isCommitting.value) {
    emit('update:visible', false)
    resetForm()
  }
}

const resetForm = () => {
  commitMessage.value = ''
  statusMessage.value = ''
  statusType.value = 'info'
}

const validateMessage = () => {
  if (commitMessage.value.trim().length === 0) {
    showStatus('请输入提交信息', 'error')
    return false
  }
  
  if (commitMessage.value.length > 200) {
    showStatus('提交信息过长，建议控制在200字符以内', 'warning')
  } else if (statusType.value === 'warning' || statusType.value === 'error') {
    statusMessage.value = ''
  }
  
  return true
}

const showStatus = (message, type = 'info') => {
  statusMessage.value = message
  statusType.value = type
}

const getFileStatusClass = (file) => {
  // 简单的文件状态判断，可以根据实际Git状态API返回的数据调整
  if (file.includes('新建')) return 'added'
  if (file.includes('删除')) return 'deleted' 
  return 'modified'
}

const getFileStatusIcon = (file) => {
  if (file.includes('新建')) return FilePlusIcon
  if (file.includes('删除')) return FileMinusIcon
  if (file.includes('修改')) return FileEditIcon
  return FileTextIcon
}

const handleCommit = async () => {
  if (!validateMessage() || !canCommit.value) return
  
  isCommitting.value = true
  showStatus('正在提交更改...', 'info')
  
  try {
    const result = await window.electronAPI.gitCommit(
      appStore.repoPath, 
      commitMessage.value.trim()
    )
    
    if (result.success) {
      showStatus('提交成功！', 'success')
      emit('commit-success')
      
      // 延迟关闭对话框
      setTimeout(() => {
        closeDialog()
      }, 1000)
    } else {
      showStatus('提交失败: ' + (result.error || '未知错误'), 'error')
    }
  } catch (error) {
    console.error('提交失败:', error)
    showStatus('提交失败: ' + error.message, 'error')
  } finally {
    isCommitting.value = false
  }
}

// 监听对话框显示状态，重置表单
watch(() => props.visible, (newVal) => {
  if (newVal) {
    resetForm()
    // 如果有建议的提交信息，可以在这里设置
    if (props.changedFiles.length === 1) {
      commitMessage.value = `Update ${props.changedFiles[0]}`
    } else if (props.changedFiles.length > 1) {
      commitMessage.value = `Update ${props.changedFiles.length} files`
    }
  }
})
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

.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
  resize: vertical;
  min-height: 80px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
}

.form-group small {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
}

.changed-files {
  margin-bottom: 20px;
}

.changed-files h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.file-list {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 13px;
}

.file-item:last-child {
  border-bottom: none;
}

.file-status {
  display: flex;
  align-items: center;
  margin-right: 8px;
  width: 20px;
  justify-content: center;
}

.file-status.added {
  color: #10b981;
}

.file-status.modified {
  color: #f59e0b;
}

.file-status.deleted {
  color: #ef4444;
}

.file-path {
  color: #4b5563;
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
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

.commit-btn.committing {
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
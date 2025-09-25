<template>
  <div class="welcome-screen">
    <div class="welcome-content">
      <div class="welcome-header">
        <h1>Markdown Editor</h1>
        <p>优雅的Markdown编辑器，支持Git版本控制和本地文件管理</p>
      </div>

      <div class="quick-actions">
        <div class="action-buttons">
          <button class="action-btn primary" @click="$emit('import-repo')">
            <div class="btn-icon">📦</div>
            <div class="btn-content">
              <div class="btn-title">导入Git仓库</div>
              <div class="btn-desc">支持GitHub、Gitee等平台</div>
            </div>
          </button>
          
          <button class="action-btn secondary" @click="$emit('select-folder')">
            <div class="btn-icon">📁</div>
            <div class="btn-content">
              <div class="btn-title">选择本地文件夹</div>
              <div class="btn-desc">打开本地Markdown文件夹</div>
            </div>
          </button>
        </div>
      </div>

      <div v-if="recentFolders.length > 0" class="recent-folders">
        <h3>最近打开</h3>
        <div class="recent-list">
          <div 
            v-for="folder in recentFolders.slice(0, 5)" 
            :key="folder.path"
            class="recent-item"
            @click="$emit('open-recent', folder)"
          >
            <div class="recent-icon">
              {{ folder.type === 'git' ? '📦' : '📁' }}
            </div>
            <div class="recent-info">
              <div class="recent-name">{{ folder.name }}</div>
              <div class="recent-path">{{ folder.path }}</div>
              <div class="recent-time">{{ formatTime(folder.lastOpened) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Props
const props = defineProps({
  recentFolders: {
    type: Array,
    default: () => []
  }
})

// Emits
defineEmits(['import-repo', 'select-folder', 'open-recent'])

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return ''
  
  const now = Date.now()
  const diff = now - timestamp
  
  if (diff < 60000) { // 1分钟内
    return '刚刚'
  } else if (diff < 3600000) { // 1小时内
    return `${Math.floor(diff / 60000)} 分钟前`
  } else if (diff < 86400000) { // 24小时内
    return `${Math.floor(diff / 3600000)} 小时前`
  } else if (diff < 604800000) { // 7天内
    return `${Math.floor(diff / 86400000)} 天前`
  } else {
    return new Date(timestamp).toLocaleDateString()
  }
}
</script>

<style scoped>
.welcome-screen {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  overflow-y: auto;
  padding: 40px 20px;
}

.welcome-content {
  max-width: 600px;
  width: 100%;
}

.welcome-header {
  text-align: center;
  margin-bottom: 48px;
}

.welcome-header h1 {
  font-size: 36px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 16px 0;
}

.welcome-header p {
  font-size: 16px;
  color: #64748b;
  margin: 0;
  line-height: 1.6;
}

.quick-actions {
  margin-bottom: 48px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-direction: column;
}

.action-btn {
  display: flex;
  align-items: center;
  padding: 24px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.action-btn.primary {
  border-color: #3b82f6;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.action-btn.primary:hover {
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
}

.action-btn.secondary {
  border-color: #d1d5db;
}

.action-btn.secondary:hover {
  border-color: #9ca3af;
}

.btn-icon {
  font-size: 32px;
  margin-right: 20px;
  min-width: 48px;
}

.btn-content {
  flex: 1;
}

.btn-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.btn-desc {
  font-size: 14px;
  opacity: 0.8;
}

.action-btn.primary .btn-desc {
  color: rgba(255, 255, 255, 0.9);
}

.action-btn.secondary .btn-desc {
  color: #6b7280;
}

.recent-folders {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.recent-folders h3 {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 20px 0;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recent-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.recent-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  transform: translateX(4px);
}

.recent-icon {
  font-size: 20px;
  margin-right: 16px;
  min-width: 24px;
}

.recent-info {
  flex: 1;
  min-width: 0;
}

.recent-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 2px;
}

.recent-path {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-time {
  font-size: 11px;
  color: #94a3b8;
}

/* 响应式 */
@media (max-width: 768px) {
  .welcome-screen {
    padding: 20px 16px;
  }
  
  .welcome-header h1 {
    font-size: 28px;
  }
  
  .action-btn {
    padding: 20px;
  }
  
  .btn-icon {
    font-size: 28px;
    margin-right: 16px;
    min-width: 40px;
  }
  
  .btn-title {
    font-size: 16px;
  }
  
  .btn-desc {
    font-size: 13px;
  }
}
</style>
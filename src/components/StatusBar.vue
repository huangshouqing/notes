<template>
  <div class="status-bar">
    <div class="status-left">
      <span class="status-item file-status">{{ fileStatus }}</span>
      
      <span v-if="gitStatus" class="status-item git-info">
        <GitBranchIcon class="git-icon" />
        {{ formatGitStatus() }}
      </span>
    </div>

    <div class="status-right">
      <span v-if="wordCount > 0" class="status-item">
        {{ wordCount }} 字符
      </span>
      
      <span v-if="cursorInfo" class="status-item cursor-info">
        第{{ cursorInfo.line }}行, 第{{ cursorInfo.column }}列
      </span>
      
      <span class="status-item encoding">
        UTF-8
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { GitBranchIcon } from 'lucide-vue-next'

// Props
const props = defineProps({
  gitStatus: {
    type: Object,
    default: null
  },
  fileStatus: {
    type: String,
    default: '就绪'
  },
  cursorInfo: {
    type: Object,
    default: () => ({ line: 1, column: 1 })
  },
  wordCount: {
    type: Number,
    default: 0
  }
})

// 计算属性
const formatGitStatus = () => {
  if (!props.gitStatus) return ''
  
  const changes = [
    ...props.gitStatus.modified,
    ...props.gitStatus.not_added,
    ...props.gitStatus.created,
    ...props.gitStatus.deleted
  ]
  
  if (changes.length === 0) {
    return '工作区清洁'
  }
  
  return `${changes.length} 个更改`
}
</script>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 32px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(229, 231, 235, 0.3);
  padding: 0 20px;
  font-size: 12px;
  color: #6b7280;
  border-radius: 0 0 16px 16px;
}

.status-left,
.status-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.status-item {
  display: flex;
  align-items: center;
  white-space: nowrap;
  padding: 4px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
  transition: all 0.2s ease;
}

.status-item:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateY(-1px);
}

.file-status {
  font-weight: 600;
  color: #1f2937;
}

.git-info {
  color: #667eea;
  font-weight: 500;
}

.git-icon {
  width: 12px;
  height: 12px;
  margin-right: 6px;
}

.cursor-info {
  color: #1f2937;
  font-weight: 500;
}

.encoding {
  color: #3b82f6;
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 768px) {
  .status-bar {
    padding: 0 12px;
    font-size: 11px;
    height: 28px;
  }
  
  .status-left,
  .status-right {
    gap: 12px;
  }
  
  .status-item {
    font-size: 10px;
    padding: 2px 6px;
  }
  
  .git-icon {
    width: 10px;
    height: 10px;
    margin-right: 4px;
  }
}
</style>
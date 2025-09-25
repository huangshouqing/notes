<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="header-actions">
        <div class="new-actions">
          <button 
            class="btn-icon"
            @click="$emit('new-file')"
            title="新建文件"
          >
            <FileTextIcon class="icon" />
          </button>
          <button 
            class="btn-icon"
            @click="$emit('new-folder')"
            title="新建文件夹"
          >
            <FolderPlusIcon class="icon" />
          </button>
        </div>
        
        <div v-if="hasRepo" class="git-actions">
          <button 
            class="btn-icon git-pull"
            @click="$emit('git-pull')"
            title="拉取更新"
          >
            <DownloadIcon class="icon" />
          </button>
          <button 
            class="btn-icon git-commit"
            @click="$emit('git-commit')"
            :disabled="!hasChanges"
            title="提交更改"
          >
            <CheckIcon class="icon" />
            <span v-if="changeCount > 0" class="change-badge">{{ changeCount }}</span>
          </button>
          <button 
            class="btn-icon git-push"
            @click="$emit('git-push')"
            title="推送到远程"
          >
            <UploadIcon class="icon" />
          </button>
        </div>
      </div>
    </div>

    <div class="file-tree">
      <div v-if="!fileTree || fileTree.length === 0" class="empty-state">
        <p>选择文件夹或导入仓库开始</p>
      </div>
      
      <FileTreeNode
        v-for="node in fileTree"
        :key="node.path"
        :node="node"
        :current-file="currentFile"
        :modified-files="modifiedFiles"
        @select-file="$emit('select-file', $event)"
        @delete-file="$emit('delete-file', $event)"
        @rename-file="$emit('rename-file', $event)"
        @new-file-in-folder="$emit('new-file-in-folder', $event)"
        @new-folder-in-folder="$emit('new-folder-in-folder', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import FileTreeNode from './FileTreeNode.vue'
import { 
  FileTextIcon, 
  FolderPlusIcon, 
  DownloadIcon, 
  CheckIcon, 
  UploadIcon 
} from 'lucide-vue-next'

// Props
defineProps({
  fileTree: {
    type: Array,
    default: () => []
  },
  currentFile: {
    type: Object,
    default: null
  },
  hasRepo: {
    type: Boolean,
    default: false
  },
  hasChanges: {
    type: Boolean,
    default: false
  },
  changeCount: {
    type: Number,
    default: 0
  },
  modifiedFiles: {
    type: Set,
    default: () => new Set()
  }
})

// Emits
defineEmits([
  'select-file', 
  'new-file', 
  'new-folder', 
  'delete-file', 
  'rename-file',
  'new-file-in-folder',
  'new-folder-in-folder',
  'git-pull', 
  'git-commit', 
  'git-push'
])
</script>

<style scoped>
.sidebar {
  width: 280px;
  min-width: 200px;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(229, 231, 235, 0.3);
  display: flex;
  flex-direction: column;
  resize: horizontal;
  overflow: hidden;
  border-radius: 16px 0 0 16px;
}

.sidebar-header {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  background: #ffffff;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.new-actions,
.git-actions {
  display: flex;
  gap: 4px;
}

.git-actions {
  position: relative;
}

.btn-icon {
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  position: relative;
}

.btn-icon:hover {
  background: #f1f5f9;
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.git-pull:hover {
  background: #dbeafe;
}

.git-commit:hover:not(:disabled) {
  background: #dcfce7;
}

.git-push:hover {
  background: #fef3c7;
}

.change-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 8px;
  min-width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon {
  width: 16px;
  height: 16px;
  color: #6b7280;
}

.btn-icon:hover .icon {
  color: #667eea;
}

.file-tree {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

/* 调整尺寸手柄 */
.sidebar::after {
  content: '';
  position: absolute;
  top: 0;
  right: -2px;
  width: 4px;
  height: 100%;
  cursor: col-resize;
  background: transparent;
  transition: background 0.2s ease;
}

.sidebar:hover::after {
  background: rgba(102, 126, 234, 0.3);
}

/* 响应式 */
@media (max-width: 768px) {
  .sidebar {
    width: 240px;
    min-width: 180px;
  }
  
  .sidebar-header {
    padding: 12px 16px;
  }
}
</style>
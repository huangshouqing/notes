<template>
  <div class="toolbar">
    <div class="toolbar-left">
      <button 
        class="btn btn-primary" 
        @click="$emit('create-project')"
        title="创建新项目"
      >
        <PlusIcon class="icon" />
        创建项目
      </button>
      
      <button 
        class="btn btn-secondary" 
        @click="$emit('import-repo')"
        title="导入Git仓库"
      >
        <FolderIcon class="icon" />
        导入仓库
      </button>
      
      <button 
        class="btn btn-secondary" 
        @click="$emit('select-folder')"
        title="选择本地文件夹"
      >
        <FolderIcon class="icon" />
        选择文件夹
      </button>
      
      <button 
        class="btn btn-secondary" 
        @click="$emit('save-file')"
        :disabled="!hasActiveFile"
        title="保存文件 (Ctrl+S)"
      >
        <SaveIcon class="icon" />
        保存
      </button>
    </div>

    <div class="toolbar-center">
      <div class="folder-info">
        <span class="folder-name">{{ appStore.repoName }}</span>
      </div>
    </div>

    <div class="toolbar-right">
      <!-- 预留空间用于未来功能 -->
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { 
  FolderIcon, 
  SaveIcon,
  PlusIcon
} from 'lucide-vue-next'

// Props
defineProps({
  hasActiveFile: {
    type: Boolean,
    default: false
  }
})

// Emits
defineEmits([
  'create-project',
  'import-repo',
  'select-folder',
  'save-file'
])

// Store
const appStore = useAppStore()

// Computed
const hasRepo = computed(() => !!appStore.repoPath)
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(229, 231, 235, 0.3);
  min-height: 60px;
  border-radius: 16px 16px 0 0;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.folder-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

.folder-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}


/* 响应式调整 */
@media (max-width: 768px) {
  .toolbar {
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 12px;
  }
  
  .toolbar-center {
    order: -1;
    width: 100%;
    margin-bottom: 8px;
  }
  
  .toolbar-left,
  .toolbar-right {
    gap: 8px;
  }
  
  .btn {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .icon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
  }
}
</style>
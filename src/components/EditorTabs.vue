<template>
  <div v-if="tabs.length > 0" class="editor-tabs">
    <div class="tab-list">
      <div
        v-for="tab in tabs"
        :key="tab.id"
        class="tab"
        :class="{ 'is-active': activeTab === tab.id }"
        @click="$emit('select-tab', tab.id)"
      >
        <FileTextIcon class="tab-icon" size="14" />
        <span class="tab-name">{{ tab.name }}</span>
        <span v-if="tab.modified" class="modified-dot">●</span>
        <button 
          class="tab-close"
          @click.stop="$emit('close-tab', tab.id)"
          title="关闭文件"
        >
          <XIcon size="12" />
        </button>
      </div>
    </div>
    
    <div class="tab-actions">
      <button class="btn-icon" title="关闭所有标签">
        <XSquareIcon size="16" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { FileTextIcon, XIcon, XSquareIcon } from 'lucide-vue-next'

// Props
defineProps({
  tabs: {
    type: Array,
    default: () => []
  },
  activeTab: {
    type: String,
    default: null
  }
})

// Emits
defineEmits(['select-tab', 'close-tab'])
</script>

<style scoped>
.editor-tabs {
  display: flex;
  align-items: center;
  background: #f6f8fa;
  border-bottom: 1px solid #d0d7de;
  min-height: 36px;
  overflow: hidden;
}

.tab-list {
  display: flex;
  align-items: center;
  flex: 1;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.tab-list::-webkit-scrollbar {
  display: none;
}

.tab {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  background: #f6f8fa;
  border: 1px solid transparent;
  border-bottom: none;
  cursor: pointer;
  font-size: 13px;
  color: #656d76;
  transition: all 0.15s ease;
  min-width: 120px;
  max-width: 200px;
  white-space: nowrap;
  position: relative;
}

.tab:hover {
  background: #ffffff;
  color: #1f2328;
}

.tab.is-active {
  background: #ffffff;
  color: #1f2328;
  border-color: #d0d7de;
  border-bottom: 1px solid #ffffff;
  margin-bottom: -1px;
  z-index: 1;
}

.tab-icon {
  margin-right: 6px;
  font-size: 12px;
}

.tab-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.modified-dot {
  color: #fb8500;
  margin: 0 4px;
  font-size: 12px;
}

.tab-close {
  background: none;
  border: none;
  color: #656d76;
  font-size: 16px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 3px;
  margin-left: 4px;
  opacity: 0;
  transition: all 0.15s ease;
}

.tab:hover .tab-close {
  opacity: 1;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #1f2328;
}

.tab-actions {
  padding: 0 8px;
  border-left: 1px solid #d0d7de;
}

/* 响应式 */
@media (max-width: 768px) {
  .tab {
    min-width: 100px;
    max-width: 150px;
    padding: 4px 8px;
  }
  
  .tab-name {
    font-size: 12px;
  }
}
</style>
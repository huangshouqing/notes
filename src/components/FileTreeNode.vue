<template>
  <div class="tree-node">
    <div 
      class="node-content"
      :class="{ 
        'is-active': isActive,
        'is-directory': node.type === 'directory',
        'is-file': node.type === 'file',
        'is-modified': isModified
      }"
      @click="handleClick"
      @dblclick="handleDoubleClick"
      @contextmenu.prevent="showContextMenu"
    >
      <!-- 展开/收起图标 -->
      <ChevronRightIcon 
        v-if="node.type === 'directory'"
        class="expand-icon"
        :class="{ expanded: isExpanded }"
        @click.stop="toggleExpanded"
      />
      
      <!-- 文件/文件夹图标 -->
      <component :is="getIconComponent()" class="file-icon" />
      
      <!-- 文件名 -->
      <span class="file-name">{{ node.name }}</span>
      
      <!-- 修改标记 -->
      <span v-if="isModified" class="modified-indicator">●</span>
    </div>

    <!-- 子节点 -->
    <div 
      v-if="node.type === 'directory' && isExpanded && node.children"
      class="children"
    >
      <FileTreeNode
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :current-file="currentFile"
        :modified-files="modifiedFiles"
        :level="level + 1"
        @select-file="$emit('select-file', $event)"
        @delete-file="$emit('delete-file', $event)"
        @rename-file="$emit('rename-file', $event)"
        @new-file-in-folder="$emit('new-file-in-folder', $event)"
        @new-folder-in-folder="$emit('new-folder-in-folder', $event)"
      />
    </div>

    <!-- 右键菜单 -->
    <ContextMenu
      :visible="contextMenuVisible"
      :x="contextMenuX"
      :y="contextMenuY"
      :target="props.node"
      @close="contextMenuVisible = false"
      @new-file="handleNewFile"
      @new-folder="handleNewFolder"
      @rename="handleRename"
      @delete="handleDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ContextMenu from './ContextMenu.vue'
import { 
  ChevronRightIcon,
  FolderIcon,
  FolderOpenIcon,
  FileTextIcon,
  FileCodeIcon,
  BracesIcon,
  PaletteIcon,
  GlobeIcon,
  ImageIcon,
  FileIcon
} from 'lucide-vue-next'

// Props
const props = defineProps({
  node: {
    type: Object,
    required: true
  },
  currentFile: {
    type: Object,
    default: null
  },
  level: {
    type: Number,
    default: 0
  },
  modifiedFiles: {
    type: Set,
    default: () => new Set()
  }
})

// 响应式数据
const isExpanded = ref(props.level < 2) // 默认展开前两层
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)

// 计算属性
const isActive = computed(() => {
  return props.currentFile && props.currentFile.path === props.node.path
})

const isModified = computed(() => {
  // 检查当前文件是否在修改文件列表中
  return props.node.type === 'file' && props.modifiedFiles.has(props.node.path)
})

// 方法
const getIconComponent = () => {
  if (props.node.type === 'directory') {
    return isExpanded.value ? FolderOpenIcon : FolderIcon
  } else {
    const ext = props.node.name.split('.').pop().toLowerCase()
    switch (ext) {
      case 'md':
        return FileTextIcon
      case 'js':
      case 'ts':
        return FileCodeIcon
      case 'json':
        return BracesIcon
      case 'css':
        return PaletteIcon
      case 'html':
        return GlobeIcon
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'svg':
        return ImageIcon
      default:
        return FileIcon
    }
  }
}

const toggleExpanded = () => {
  if (props.node.type === 'directory') {
    isExpanded.value = !isExpanded.value
  }
}

// Emits
const emit = defineEmits(['select-file', 'delete-file', 'rename-file', 'new-file-in-folder', 'new-folder-in-folder'])

const handleClick = () => {
  if (props.node.type === 'directory') {
    toggleExpanded()
  } else {
    // 选中文件
    emit('select-file', props.node)
  }
}

const handleDoubleClick = () => {
  if (props.node.type === 'file') {
    // 双击文件时选中
    emit('select-file', props.node)
  }
}

const showContextMenu = (event) => {
  contextMenuX.value = event.clientX
  contextMenuY.value = event.clientY
  contextMenuVisible.value = true
}

// 上下文菜单处理方法
const handleNewFile = (target) => {
  emit('new-file-in-folder', target.path)
}

const handleNewFolder = (target) => {
  emit('new-folder-in-folder', target.path)
}

const handleRename = (target) => {
  emit('rename-file', target.path)
}

const handleDelete = (target) => {
  emit('delete-file', target.path)
}
</script>

<style scoped>
.tree-node {
  user-select: none;
}

.node-content {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  padding-left: calc(8px + v-bind('level * 16 + "px"'));
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.15s ease;
  font-size: 13px;
  line-height: 1.4;
}

.node-content:hover {
  background-color: #f3f4f6;
}

.node-content.is-active {
  background-color: #0969da;
  color: white;
}

.node-content.is-active:hover {
  background-color: #0860ca;
}

.expand-icon {
  width: 14px;
  height: 14px;
  color: #9ca3af;
  margin-right: 6px;
  transition: transform 0.2s ease, color 0.2s ease;
  cursor: pointer;
  flex-shrink: 0;
}

.expand-icon.expanded {
  transform: rotate(90deg);
}

.expand-icon:hover {
  color: #667eea;
}

.file-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
  flex-shrink: 0;
  color: #6b7280;
}

/* 不同文件类型的图标颜色 */
.node-content:has(.file-icon[data-file-type="markdown"]) .file-icon {
  color: #3b82f6;
}

.node-content:has(.file-icon[data-file-type="code"]) .file-icon {
  color: #f59e0b;
}

.node-content:has(.file-icon[data-file-type="style"]) .file-icon {
  color: #8b5cf6;
}

.node-content:has(.file-icon[data-file-type="image"]) .file-icon {
  color: #10b981;
}

.is-directory .file-icon {
  color: #667eea;
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 修改文件的高亮样式 */
.node-content.is-modified .file-name {
  color: #fb8500;
  font-weight: 500;
}

.node-content.is-modified:not(.is-active) {
  background-color: rgba(251, 133, 0, 0.1);
}

.node-content.is-modified .file-icon {
  color: #fb8500 !important;
}

.modified-indicator {
  color: #fb8500;
  font-weight: bold;
  margin-left: 4px;
}

.children {
  margin-left: 0;
}

/* 活跃状态下的修改指示器 */
.node-content.is-active .modified-indicator {
  color: #ffffff;
}

.node-content.is-active .expand-icon {
  color: rgba(255, 255, 255, 0.8);
}
</style>
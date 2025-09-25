<template>
  <div 
    v-if="visible" 
    class="context-menu-overlay" 
    @click="close"
    @contextmenu.prevent="close"
  >
    <div 
      class="context-menu"
      :style="menuStyle"
      @click.stop
    >
      <div 
        v-for="item in menuItems" 
        :key="item.key"
        class="menu-item"
        :class="{ disabled: item.disabled }"
        @click="!item.disabled && handleItemClick(item)"
      >
        <component :is="item.icon" size="16" class="menu-icon" />
        <span>{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { 
  FileTextIcon, 
  FolderPlusIcon, 
  EditIcon, 
  TrashIcon 
} from 'lucide-vue-next'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  x: {
    type: Number,
    default: 0
  },
  y: {
    type: Number,
    default: 0
  },
  target: {
    type: Object,
    default: null
  }
})

// Emits
const emit = defineEmits(['close', 'new-file', 'new-folder', 'rename', 'delete'])

// Computed
const menuItems = computed(() => {
  if (!props.target) return []
  
  const items = []
  
  // 如果是文件夹，添加新建选项
  if (props.target.type === 'directory') {
    items.push({
      key: 'new-file',
      label: '新建文件',
      icon: FileTextIcon
    })
    items.push({
      key: 'new-folder',
      label: '新建文件夹',
      icon: FolderPlusIcon
    })
    
    // 分隔线（通过样式实现）
    if (items.length > 0) {
      items.push({
        key: 'separator',
        separator: true
      })
    }
  }
  
  // 重命名和删除选项
  items.push({
    key: 'rename',
    label: '重命名',
    icon: EditIcon
  })
  items.push({
    key: 'delete',
    label: '删除',
    icon: TrashIcon
  })
  
  return items
})

const menuStyle = computed(() => {
  return {
    left: `${props.x}px`,
    top: `${props.y}px`
  }
})

// Methods
const close = () => {
  emit('close')
}

const handleItemClick = (item) => {
  if (item.separator) return
  
  emit(item.key, props.target)
  close()
}

// Watch for ESC key
const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    close()
  }
}

watch(() => props.visible, (visible) => {
  if (visible) {
    document.addEventListener('keydown', handleKeydown)
    nextTick(() => {
      // 确保菜单不会超出屏幕边界
      const menu = document.querySelector('.context-menu')
      if (menu) {
        const rect = menu.getBoundingClientRect()
        const windowWidth = window.innerWidth
        const windowHeight = window.innerHeight
        
        let newX = props.x
        let newY = props.y
        
        // 检查右边界
        if (rect.right > windowWidth) {
          newX = windowWidth - rect.width - 10
        }
        
        // 检查下边界
        if (rect.bottom > windowHeight) {
          newY = windowHeight - rect.height - 10
        }
        
        // 检查左边界
        if (newX < 0) newX = 10
        
        // 检查上边界
        if (newY < 0) newY = 10
        
        menu.style.left = `${newX}px`
        menu.style.top = `${newY}px`
      }
    })
  } else {
    document.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<style scoped>
.context-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: transparent;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(140, 149, 159, 0.2);
  padding: 4px 0;
  min-width: 160px;
  z-index: 10000;
  font-size: 14px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  color: #1f2328;
  transition: background-color 0.15s ease;
  gap: 8px;
}

.menu-item:hover:not(.disabled) {
  background-color: #f3f4f6;
}

.menu-item.disabled {
  color: #8b949e;
  cursor: not-allowed;
}

.menu-item.separator {
  height: 1px;
  background: #e5e7eb;
  margin: 4px 0;
  padding: 0;
  cursor: default;
}

.menu-item.separator:hover {
  background: #e5e7eb;
}

.menu-icon {
  flex-shrink: 0;
  color: #656d76;
}

.menu-item:hover:not(.disabled) .menu-icon {
  color: #1f2328;
}
</style>
<template>
  <div v-if="visible" class="dialog-overlay" @click="closeDialog">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>{{ isFolder ? '新建文件夹' : '新建文件' }}</h3>
        <button class="close-btn" @click="closeDialog">
          <XIcon size="16" />
        </button>
      </div>
      
      <div class="dialog-body">
        <div class="input-group">
          <label>{{ isFolder ? '文件夹名称' : '文件名称' }}</label>
          <input
            ref="nameInput"
            v-model="name"
            type="text"
            :placeholder="isFolder ? '输入文件夹名称' : '输入文件名称（如：README.md）'"
            @keyup.enter="confirm"
            @keyup.escape="closeDialog"
          />
        </div>
      </div>
      
      <div class="dialog-footer">
        <button class="btn btn-secondary" @click="closeDialog">取消</button>
        <button class="btn btn-primary" @click="confirm" :disabled="!name.trim()">
          {{ isFolder ? '创建文件夹' : '创建文件' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { XIcon } from 'lucide-vue-next'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  isFolder: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['update:visible', 'confirm'])

// Data
const name = ref('')
const nameInput = ref(null)

// Methods
const closeDialog = () => {
  name.value = ''
  emit('update:visible', false)
}

const confirm = () => {
  if (!name.value.trim()) return
  
  emit('confirm', {
    name: name.value.trim(),
    isFolder: props.isFolder
  })
  
  closeDialog()
}

// Watch for dialog visibility to focus input
watch(() => props.visible, (visible) => {
  if (visible) {
    name.value = props.isFolder ? '' : 'untitled.md'
    nextTick(() => {
      if (nameInput.value) {
        nameInput.value.focus()
        // 如果是文件，选中文件名部分（不包括扩展名）
        if (!props.isFolder && name.value.includes('.')) {
          const dotIndex = name.value.lastIndexOf('.')
          nameInput.value.setSelectionRange(0, dotIndex)
        }
      }
    })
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
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 400px;
  max-width: 90vw;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.dialog-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2328;
}

.close-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #656d76;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #1f2328;
}

.dialog-body {
  padding: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 14px;
  font-weight: 500;
  color: #1f2328;
}

.input-group input {
  padding: 8px 12px;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.15s ease;
}

.input-group input:focus {
  outline: none;
  border-color: #0969da;
  box-shadow: 0 0 0 3px rgba(9, 105, 218, 0.1);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
}

.btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-secondary {
  background: #f6f8fa;
  color: #656d76;
  border: 1px solid #d0d7de;
}

.btn-secondary:hover {
  background: #f3f4f6;
  border-color: #afb8c1;
}

.btn-primary {
  background: #0969da;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #0860ca;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
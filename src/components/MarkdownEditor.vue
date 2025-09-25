<template>
  <div class="markdown-editor">
    <!-- 编辑器面板 -->
    <div 
      v-show="showEditor" 
      class="editor-panel" 
      :class="{ 'full-width': viewMode === 'edit' }"
    >
      <div class="editor-header">
        <div class="editor-title">
          <FileTextIcon class="file-icon" size="16" />
          <span>{{ file?.name || 'Untitled' }}</span>
        </div>
        <div class="editor-controls">
          <div class="view-mode-buttons">
            <button 
              class="btn-icon mode-btn" 
              :class="{ active: viewMode === 'edit' }"
              @click="setViewMode('edit')"
              title="只显示编辑器"
            >
              <EditIcon size="16" />
            </button>
            <button 
              class="btn-icon mode-btn" 
              :class="{ active: viewMode === 'split' }"
              @click="setViewMode('split')"
              title="编辑器 + 预览"
            >
              <ColumnsIcon size="16" />
            </button>
            <button 
              class="btn-icon mode-btn" 
              :class="{ active: viewMode === 'preview' }"
              @click="setViewMode('preview')"
              title="只显示预览"
            >
              <EyeIcon size="16" />
            </button>
          </div>
          <!-- <button class="btn-icon" title="全屏编辑" @click="toggleFullscreen">
            <component :is="isFullscreen ? MinimizeIcon : MaximizeIcon" size="16" />
          </button> -->
        </div>
      </div>
      <div ref="editorContainer" class="editor-container"></div>
    </div>

    <!-- 预览面板 -->
    <div 
      v-show="showPreview" 
      class="preview-panel"
      :class="{ 'full-width': viewMode === 'preview' }"
    >
      <div class="preview-header">
        <div class="preview-title">
          <EyeIcon class="preview-icon" size="16" />
          <span>预览</span>
        </div>
        <div class="preview-controls">
          <!-- 只有在预览模式下才显示视图模式切换按钮 -->
          <div v-if="viewMode === 'preview'" class="view-mode-buttons">
            <button 
              class="btn-icon mode-btn" 
              @click="setViewMode('edit')"
              title="切换到编辑模式"
            >
              <EditIcon size="14" />
            </button>
            <button 
              class="btn-icon mode-btn" 
              @click="setViewMode('split')"
              title="切换到分屏模式"
            >
              <ColumnsIcon size="14" />
            </button>
          </div>
          <button 
            class="btn-icon" 
            :class="{ 'active': syncScroll }"
            title="同步滚动：编辑器和预览同步滚动" 
            @click="toggleSyncScroll"
          >
            <component :is="syncScroll ? LockIcon : UnlockIcon" size="16" />
          </button>
          <button class="btn-icon" title="导出为HTML文件" @click="exportHtml">
            <DownloadIcon size="16" />
          </button>
        </div>
      </div>
      <div ref="previewContainer" class="preview-content" v-html="renderedHtml"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed, nextTick } from 'vue'
import { marked } from 'marked'
import { 
  FileTextIcon, 
  EditIcon, 
  EyeIcon, 
  MaximizeIcon, 
  MinimizeIcon,
  ColumnsIcon,
  LockIcon,
  UnlockIcon,
  DownloadIcon
} from 'lucide-vue-next'

// Monaco Editor
import * as monaco from 'monaco-editor'

// Props
const props = defineProps({
  file: {
    type: Object,
    default: null
  },
  content: {
    type: String,
    default: ''
  },
  previewVisible: {
    type: Boolean,
    default: true
  }
})

// Emits
const emit = defineEmits(['content-change', 'toggle-preview', 'save-file'])

// 响应式数据
const editorContainer = ref(null)
const previewContainer = ref(null)
const monacoEditor = ref(null)
const isModified = ref(false)
const isFullscreen = ref(false)
const syncScroll = ref(true)
const viewMode = ref('split') // 'edit' | 'split' | 'preview'
const isSettingValue = ref(false) // 标志位：防止setValue时触发修改状态
// 简单的渲染状态
const renderedHtml = ref('<div class="empty-preview">开始编写Markdown内容...</div>')

// 计算属性
const showEditor = computed(() => viewMode.value !== 'preview')
const showPreview = computed(() => viewMode.value !== 'edit')

// 简化Marked配置 - 移除可能导致性能问题的代码高亮
marked.setOptions({
  breaks: true,
  gfm: true,
  headerIds: false,
  mangle: false
})

// 超简单直接渲染函数
const renderMarkdown = (content) => {
  if (!content) {
    renderedHtml.value = '<div class="empty-preview">开始编写Markdown内容...</div>'
    return
  }
  
  try {
    // 直接同步渲染，一步到位
    renderedHtml.value = marked(content)
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    renderedHtml.value = '<div class="error-preview">Markdown渲染出错</div>'
  }
}

// 方法
const initMonacoEditor = async () => {
  if (!editorContainer.value) return

  // 使用VSCode的Monaco Editor
  await createMonacoEditor()
}

const createMonacoEditor = async () => {
  if (!editorContainer.value) return

  try {
    // 禁用Monaco Editor的worker，简化配置
    self.MonacoEnvironment = {
      getWorker: () => null
    }

    // 创建Monaco编辑器实例
    const editor = monaco.editor.create(editorContainer.value, {
      value: props.content || '',
      language: 'markdown',
      theme: 'vs',
      fontSize: 14,
      fontFamily: '"JetBrains Mono", "Fira Code", "Source Code Pro", Menlo, Monaco, Consolas, "Courier New", monospace',
      lineHeight: 1.6,
      wordWrap: 'on',
      wordWrapColumn: 120,
      // 核心性能设置
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      // 渲染优化
      renderLineHighlight: 'line',
      renderWhitespace: 'none',
      renderControlCharacters: false,
      // 滚动优化
      scrollbar: {
        vertical: 'auto',
        horizontal: 'auto',
        verticalScrollbarSize: 8,
        horizontalScrollbarSize: 8
      },
      // 其他优化
      contextmenu: true,
      mouseWheelZoom: false,
      multiCursorModifier: 'alt',
      quickSuggestions: false,
      suggestOnTriggerCharacters: false,
      acceptSuggestionOnEnter: 'off',
      tabCompletion: 'off',
      wordBasedSuggestions: 'off',
      // 性能相关
      disableLayerHinting: false,
      disableMonospaceOptimizations: false,
      hideCursorInOverviewRuler: false
    })

    // 监听内容变化
    editor.onDidChangeModelContent(() => {
      // 如果正在设置值，不触发修改状态
      if (isSettingValue.value) return
      
      const value = editor.getValue()
      isModified.value = value !== props.content
      emit('content-change', value)
      renderMarkdown(value)
    })

    // 监听滚动变化
    editor.onDidScrollChange(() => {
      if (syncScroll.value) {
        syncPreviewScroll()
      }
    })

    // 添加保存快捷键
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      emit('save-file')
    })

    // 存储编辑器引用
    monacoEditor.value = {
      editor: editor,
      getValue: () => editor.getValue(),
      setValue: (value) => {
        isSettingValue.value = true
        editor.setValue(value || '')
        nextTick(() => {
          isSettingValue.value = false
        })
      },
      getScrollTop: () => editor.getScrollTop(),
      getScrollHeight: () => editor.getScrollHeight(),
      getClientHeight: () => {
        const layoutInfo = editor.getLayoutInfo()
        return layoutInfo.height
      },
      dispose: () => {
        editor.dispose()
      }
    }

    console.log('Monaco编辑器创建成功')
  } catch (error) {
    console.error('Monaco编辑器创建失败:', error)
    // 如果Monaco创建失败，回退到简单编辑器
    createFallbackEditor()
  }
}

const createFallbackEditor = () => {
  if (!editorContainer.value) return

  const textarea = document.createElement('textarea')
  textarea.value = props.content || ''
  textarea.style.cssText = `
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    resize: none;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    font-size: 14px;
    line-height: 1.6;
    padding: 16px;
    background: #ffffff;
    tab-size: 2;
  `

  textarea.addEventListener('input', (e) => {
    // 如果正在设置值，不触发修改状态
    if (isSettingValue.value) return
    
    const newValue = e.target.value
    isModified.value = newValue !== props.content
    emit('content-change', newValue)
    renderMarkdown(newValue)
  })

  monacoEditor.value = {
    element: textarea,
    getValue: () => textarea.value,
    setValue: (value) => { 
      isSettingValue.value = true
      textarea.value = value || ''
      nextTick(() => {
        isSettingValue.value = false
      })
    },
    getScrollTop: () => textarea.scrollTop,
    getScrollHeight: () => textarea.scrollHeight,
    getClientHeight: () => textarea.clientHeight,
    dispose: () => { if (textarea.parentNode) textarea.parentNode.removeChild(textarea) }
  }

  editorContainer.value.appendChild(textarea)
}

const syncPreviewScroll = () => {
  if (!syncScroll.value || !monacoEditor.value || !previewContainer.value) return

  const editor = monacoEditor.value
  const preview = previewContainer.value

  let scrollTop, scrollHeight, clientHeight

  // Monaco Editor API
  if (editor.editor) {
    scrollTop = editor.editor.getScrollTop()
    scrollHeight = editor.editor.getScrollHeight()
    const layoutInfo = editor.editor.getLayoutInfo()
    clientHeight = layoutInfo.height
  }
  // 回退编辑器API
  else {
    scrollTop = editor.getScrollTop()
    scrollHeight = editor.getScrollHeight()
    clientHeight = editor.getClientHeight()
  }

  // 避免除零错误
  if (scrollHeight <= clientHeight) return
  
  const scrollPercentage = scrollTop / (scrollHeight - clientHeight)
  const maxPreviewScroll = preview.scrollHeight - preview.clientHeight
  
  if (maxPreviewScroll <= 0) return
  
  const previewScrollTop = scrollPercentage * maxPreviewScroll
  preview.scrollTop = previewScrollTop
}

const setupScrollSync = () => {
  // 新的简化编辑器直接在textarea上监听滚动事件
  // 不需要额外的设置
}

const toggleSyncScroll = () => {
  syncScroll.value = !syncScroll.value
}

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value
  // 这里可以添加全屏逻辑
}

// 设置视图模式
const setViewMode = (mode) => {
  viewMode.value = mode
  
  // 在下一帧重新调整编辑器大小（如果需要）
  nextTick(() => {
    if (monacoEditor.value && showEditor.value) {
      monacoEditor.value.layout()
    }
  })
}

const exportHtml = () => {
  const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${props.file?.name || 'Untitled'}</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.8.0/styles/github.min.css">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; }
    </style>
</head>
<body>
    ${renderedHtml.value}
</body>
</html>`

  const blob = new Blob([htmlContent], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.file?.name.replace('.md', '') || 'untitled'}.html`
  a.click()
  URL.revokeObjectURL(url)
}

// 生命周期
onMounted(async () => {
  await nextTick()
  await initMonacoEditor()
  // 编辑器初始化后设置滚动同步
  setupScrollSync()
  // 初始化时渲染内容
  renderMarkdown(props.content)
})

onUnmounted(() => {
  // 清理编辑器
  if (monacoEditor.value) {
    monacoEditor.value.dispose()
    monacoEditor.value = null
  }
})

// 监听器
watch(() => props.content, (newContent) => {
  // 更新编辑器内容
  if (monacoEditor.value && monacoEditor.value.getValue() !== newContent) {
    monacoEditor.value.setValue(newContent || '')
    isModified.value = false
  }
  
  // 重新渲染预览
  renderMarkdown(newContent)
})

watch(() => props.file, () => {
  isModified.value = false
})
</script>

<style scoped>
.markdown-editor {
  display: flex;
  flex: 1;
  height: 100%;
  overflow: hidden;
}

.editor-panel,
.preview-panel {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 300px;
}

.editor-panel.full-width,
.preview-panel.full-width {
  flex: none;
  width: 100%;
}

.editor-header,
.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #f6f8fa;
  border-bottom: 1px solid #d0d7de;
  min-height: 40px;
}

.view-mode-buttons {
  display: flex;
  gap: 2px;
  margin-right: 8px;
  padding: 2px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #d0d7de;
}

.mode-btn {
  padding: 4px 8px !important;
  font-size: 12px !important;
  border-radius: 4px !important;
  transition: all 0.15s ease;
  background: none;
  border: none;
  cursor: pointer;
  color: #656d76;
  min-width: 32px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mode-btn.active {
  background: #0969da;
  color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.mode-btn:hover:not(.active) {
  background: #f3f4f6;
  color: #374151;
}

.editor-title,
.preview-title {
  display: flex;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: #1f2328;
}

.file-icon,
.preview-icon {
  margin-right: 8px;
  font-size: 14px;
}

.editor-controls,
.preview-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.preview-controls .btn-icon.active {
  background: #0969da;
  color: white;
}

.preview-controls .btn-icon.active:hover {
  background: #0860ca;
}

.editor-container {
  flex: 1;
  overflow: hidden;
  background: #ffffff;
}

/* Monaco编辑器样式 */
.editor-container :deep(.monaco-editor) {
  height: 100% !important;
}

.editor-container :deep(.monaco-scrollable-element > .scrollbar) {
  width: 8px !important;
  height: 8px !important;
}

.editor-container :deep(.monaco-scrollable-element > .scrollbar > .slider) {
  background: #cbd5e1 !important;
  border-radius: 4px !important;
}

.editor-container :deep(.monaco-scrollable-element > .scrollbar > .slider:hover) {
  background: #94a3b8 !important;
}

.editor-container :deep(.monaco-editor .scroll-decoration) {
  box-shadow: none !important;
}

.editor-container :deep(.monaco-editor .margin) {
  background: #ffffff !important;
}

.editor-container :deep(.monaco-editor .monaco-editor-background) {
  background: #ffffff !important;
}

.editor-container :deep(.monaco-editor .view-lines) {
  line-height: 1.6 !important;
}

.editor-container :deep(.monaco-editor .current-line) {
  background: rgba(59, 130, 246, 0.1) !important;
}

.editor-container :deep(.monaco-editor .selected-text) {
  background: rgba(59, 130, 246, 0.2) !important;
}

/* 回退编辑器样式 */
.editor-container :deep(textarea) {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

.editor-container :deep(textarea::-webkit-scrollbar) {
  width: 8px;
  height: 8px;
}

.editor-container :deep(textarea::-webkit-scrollbar-track) {
  background: #f1f5f9;
  border-radius: 4px;
}

.editor-container :deep(textarea::-webkit-scrollbar-thumb) {
  background: #cbd5e1;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.editor-container :deep(textarea::-webkit-scrollbar-thumb:hover) {
  background: #94a3b8;
}

.preview-panel {
  border-left: 1px solid #d0d7de;
  background: #ffffff;
}

.preview-content {
  flex: 1;
  padding: 24px 32px;
  overflow-y: auto;
  line-height: 1.74;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
  color: #2e3440;
  font-size: 16px;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

/* 预览面板滚动条样式 */
.preview-content::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.preview-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.preview-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.preview-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 掘金风格 Markdown 样式 */
.preview-content :deep(h1),
.preview-content :deep(h2),
.preview-content :deep(h3),
.preview-content :deep(h4),
.preview-content :deep(h5),
.preview-content :deep(h6) {
  margin-top: 32px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
  color: #1f2937;
  position: relative;
}

.preview-content :deep(h1) {
  font-size: 28px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.preview-content :deep(h2) {
  font-size: 24px;
  border-bottom: 1px solid #f3f4f6;
  padding-bottom: 8px;
  margin-bottom: 18px;
}

.preview-content :deep(h3) {
  font-size: 20px;
  margin-bottom: 16px;
}

.preview-content :deep(h4) {
  font-size: 18px;
  margin-bottom: 14px;
}

.preview-content :deep(h5) {
  font-size: 16px;
  margin-bottom: 12px;
}

.preview-content :deep(h6) {
  font-size: 14px;
  margin-bottom: 10px;
  color: #6b7280;
}

.preview-content :deep(p) {
  margin-bottom: 16px;
  line-height: 1.74;
  color: #374151;
}

.preview-content :deep(blockquote) {
  margin: 16px 0;
  padding: 16px 20px;
  background-color: #f8fafc;
  border-left: 4px solid #3b82f6;
  border-radius: 0 6px 6px 0;
  color: #475569;
  font-style: italic;
  position: relative;
}

.preview-content :deep(blockquote::before) {
  content: '"';
  position: absolute;
  top: -5px;
  left: 10px;
  font-size: 48px;
  color: #cbd5e1;
  font-family: Georgia, serif;
}

.preview-content :deep(code) {
  padding: 2px 6px;
  margin: 0 2px;
  font-size: 14px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  font-family: "JetBrains Mono", "Fira Code", "Source Code Pro", Menlo, Monaco, Consolas, "Courier New", monospace;
  color: #e11d48;
  font-weight: 500;
}

.preview-content :deep(pre) {
  margin: 16px 0;
  padding: 20px;
  overflow-x: auto;
  font-size: 14px;
  line-height: 1.5;
  background: #1e293b;
  border-radius: 8px;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.preview-content :deep(pre code) {
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
  font-size: inherit;
  color: #f8fafc;
  font-weight: normal;
}

.preview-content :deep(a) {
  color: #3b82f6;
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: all 0.2s ease;
}

.preview-content :deep(a:hover) {
  color: #1d4ed8;
  border-bottom-color: #3b82f6;
}

.preview-content :deep(strong) {
  font-weight: 600;
  color: #1f2937;
}

.preview-content :deep(em) {
  font-style: italic;
  color: #4b5563;
}

.preview-content :deep(table) {
  border-spacing: 0;
  border-collapse: collapse;
  margin: 20px 0;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.preview-content :deep(table th),
.preview-content :deep(table td) {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.preview-content :deep(table th) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #d1d5db;
}

.preview-content :deep(table td) {
  background: #ffffff;
}

.preview-content :deep(table tr:hover td) {
  background: #f8fafc;
}

.preview-content :deep(ul),
.preview-content :deep(ol) {
  margin: 16px 0;
  padding-left: 24px;
}

.preview-content :deep(li) {
  margin-bottom: 8px;
  line-height: 1.6;
  color: #374151;
}

.preview-content :deep(ul li) {
  list-style-type: none;
  position: relative;
}

.preview-content :deep(ul li::before) {
  content: '•';
  color: #3b82f6;
  font-weight: bold;
  position: absolute;
  left: -16px;
}

.preview-content :deep(hr) {
  border: none;
  height: 1px;
  background: linear-gradient(to right, transparent, #d1d5db, transparent);
  margin: 32px 0;
}

.preview-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin: 16px 0;
}

.empty-preview,
.error-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #656d76;
  font-style: italic;
}

.error-preview {
  color: #d73a49;
}

/* 响应式 */
@media (max-width: 768px) {
  .markdown-editor {
    flex-direction: column;
  }
  
  .preview-panel {
    border-left: none;
    border-top: 1px solid #d0d7de;
  }
  
  .preview-content {
    padding: 16px;
  }
}
</style>
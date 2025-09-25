# 🚀 快速开始

## 1. 安装依赖

```bash
npm install
```

## 2. 启动开发环境

```bash
npm run electron:dev
```

这个命令会同时启动：
- Vite 开发服务器 (Vue 前端)
- Electron 桌面应用

## 3. 使用应用

### 第一步：导入 Git 仓库
1. 点击工具栏的 "📁 导入仓库" 按钮
2. 输入仓库 URL，例如：
   - `https://github.com/username/repo.git`
   - `https://gitee.com/username/repo.git`
3. 选择本地存储路径
4. 点击"导入"等待克隆完成

### 第二步：编辑 Markdown 文件
1. 在左侧文件树中选择 `.md` 文件
2. 在左侧编辑器中修改内容
3. 右侧实时查看渲染效果
4. 按 `Ctrl+S` 保存文件

### 第三步：提交更改
1. 按 `Ctrl+Enter` 或点击"✅ 提交"按钮
2. 输入提交信息
3. 点击"提交"按钮
4. 使用"⬆️ 推送"按钮推送到远程仓库

## 🎯 主要功能

- ✅ Git 仓库导入 (GitHub/Gitee/GitLab)
- ✅ 文件树浏览
- ✅ Monaco Editor 代码编辑
- ✅ Markdown 实时预览
- ✅ Git 版本控制 (commit/push/pull)
- ✅ 多文件标签页
- ✅ 响应式界面设计

## ⚡ 快捷键

| 快捷键 | 功能 |
|-------|------|
| `Ctrl+O` | 导入仓库 |
| `Ctrl+S` | 保存文件 |
| `Ctrl+Enter` | 提交更改 |
| `Ctrl+Shift+P` | 推送到远程 |
| `Ctrl+Shift+L` | 拉取更新 |

## 🛠️ 构建应用

### 开发构建
```bash
npm run build:vue
npm run electron:pack
```

### 发布构建
```bash
npm run electron:dist
```

## 🎨 技术亮点

- **现代化架构**: Electron + Vue 3 + Vite
- **高性能编辑**: Monaco Editor (VS Code 内核)
- **实时预览**: Marked + highlight.js
- **Git 集成**: simple-git 完整工作流
- **状态管理**: Pinia 响应式状态
- **安全设计**: contextIsolation + preload

立即开始使用你的 Markdown Git Editor！🎉
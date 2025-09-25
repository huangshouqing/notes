# Markdown Git Editor

一个基于 Electron + Vue3 开发的现代化 Markdown 编辑器，集成了完整的 Git 版本控制功能。

## ✨ 主要特性

### 🌐 Git 集成
- **仓库导入**: 支持从 GitHub、Gitee 等平台直接克隆仓库
- **版本控制**: 完整的 Git 工作流 (commit, push, pull)
- **状态监控**: 实时显示文件更改状态和仓库状态
- **分支管理**: 显示当前分支信息

### 📝 Markdown 编辑
- **Monaco Editor**: 集成 VS Code 同款编辑器，提供丰富的编辑功能
- **语法高亮**: 支持 Markdown 语法和代码块高亮
- **实时预览**: 左侧编辑，右侧实时渲染预览
- **同步滚动**: 编辑器和预览区域滚动同步

### 🎨 用户界面
- **现代化设计**: 仿 GitHub 风格的界面设计
- **响应式布局**: 适配不同屏幕尺寸
- **文件树**: 直观的目录结构展示
- **标签页**: 支持同时编辑多个文件

### 🚀 其他功能
- **自动保存**: 支持手动和自动保存
- **导出功能**: 支持导出为 HTML 格式
- **快捷键**: 丰富的键盘快捷键支持
- **跨平台**: 支持 Windows、macOS 和 Linux

## 🛠️ 技术栈

- **前端框架**: Vue 3 + Composition API
- **状态管理**: Pinia
- **构建工具**: Vite
- **桌面应用**: Electron
- **编辑器**: Monaco Editor
- **Markdown 渲染**: Marked + highlight.js
- **Git 操作**: simple-git

## 📦 安装与使用

### 环境要求

- Node.js 16+
- npm 或 yarn
- Git

### 安装依赖

```bash
npm install
```

> 注意：项目使用了 Lucide Vue 图标库，如果安装失败请检查网络连接。

### 开发模式

```bash
# 启动开发服务器和 Electron 应用
npm run electron:dev
```

### 构建应用

```bash
# 构建 Vue 应用
npm run build:vue

# 打包 Electron 应用
npm run electron:pack

# 构建发布版本
npm run electron:dist
```

## 🎯 使用指南

### 1. 导入 Git 仓库

1. 点击工具栏的"导入仓库"按钮
2. 输入 Git 仓库 URL（支持 HTTPS 和 SSH）
3. 选择本地存储路径
4. 点击"导入"开始克隆

### 2. 编辑 Markdown 文件

1. 在左侧文件树中选择 `.md` 文件
2. 在编辑器中进行修改
3. 右侧实时查看渲染效果
4. 使用 `Ctrl+S` 保存文件

### 3. Git 操作

- **提交更改**: `Ctrl+Enter` 或点击工具栏"提交"按钮
- **推送到远程**: `Ctrl+Shift+P` 或点击"推送"按钮  
- **拉取更新**: `Ctrl+Shift+L` 或点击"拉取"按钮

## ⌨️ 快捷键

| 快捷键 | 功能 |
|-------|------|
| `Ctrl+O` | 导入仓库 |
| `Ctrl+S` | 保存文件 |
| `Ctrl+Enter` | Git 提交 |
| `Ctrl+Shift+P` | Git 推送 |
| `Ctrl+Shift+L` | Git 拉取 |
| `Ctrl+W` | 关闭当前标签 |
| `Ctrl+Shift+W` | 关闭所有标签 |
| `F11` | 切换全屏 |

## 🔧 配置说明

### 支持的 Git 托管平台

- GitHub (github.com)
- Gitee (gitee.com)  
- GitLab (gitlab.com)
- 其他兼容 Git 协议的平台

### 文件类型支持

- `.md` - Markdown 文件
- `.markdown` - Markdown 文件
- `.txt` - 纯文本文件

## 📁 项目结构

```
markdown-git-editor/
├── src/
│   ├── main/              # Electron 主进程
│   │   └── main.js
│   ├── preload/           # Preload 脚本
│   │   └── preload.js
│   ├── components/        # Vue 组件
│   ├── stores/           # Pinia 状态管理
│   ├── styles/           # 样式文件
│   ├── App.vue           # 根组件
│   └── main.js           # Vue 应用入口
├── index.html            # HTML 入口
├── vite.config.js        # Vite 配置
└── package.json          # 项目配置
```

## 🐛 常见问题

### Q: Monaco Editor 加载失败怎么办？
A: 应用会自动降级到简单的文本编辑器，确保网络连接正常即可。

### Q: Git 操作失败怎么办？
A: 检查网络连接、仓库权限和 Git 凭据设置。

### Q: 如何处理合并冲突？
A: 目前需要在命令行中手动解决冲突，后续版本会增加图形化冲突解决功能。

## 🚧 开发计划

- [ ] 图形化合并冲突解决
- [ ] 更多主题支持
- [ ] 插件系统
- [ ] 云端同步
- [ ] 协作编辑

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 支持

如果遇到问题或有功能建议，请在 GitHub 上创建 Issue。
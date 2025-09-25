import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  // 状态
  const repoPath = ref('')
  const repoName = ref('未选择仓库')
  const currentBranch = ref('')
  const gitRemoteUrl = ref('')

  // 操作
  const setRepoPath = (path) => {
    repoPath.value = path
  }

  const setRepoName = (name) => {
    repoName.value = name
  }

  const setCurrentBranch = (branch) => {
    currentBranch.value = branch
  }

  const setGitRemoteUrl = (url) => {
    gitRemoteUrl.value = url
  }

  const clearRepo = () => {
    repoPath.value = ''
    repoName.value = '未选择仓库'
    currentBranch.value = ''
    gitRemoteUrl.value = ''
  }

  return {
    repoPath,
    repoName,
    currentBranch,
    gitRemoteUrl,
    setRepoPath,
    setRepoName,
    setCurrentBranch,
    setGitRemoteUrl,
    clearRepo
  }
})
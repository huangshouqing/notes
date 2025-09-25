// 开发环境启动脚本
const { spawn } = require('child_process')
const { createServer } = require('vite')
const electron = require('electron')

let electronProcess = null
let manualRestart = false

function startElectron() {
  const args = [
    'src/main/main.js',
    '--inspect=5858',
    '--remote-debugging-port=9223'
  ]

  electronProcess = spawn(electron, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'development'
    }
  })

  electronProcess.on('close', () => {
    if (!manualRestart) {
      process.exit()
    }
  })
}

function restartElectron() {
  manualRestart = true
  if (electronProcess) {
    electronProcess.kill()
  }
  setTimeout(() => {
    manualRestart = false
    startElectron()
  }, 1000)
}

async function startVite() {
  const server = await createServer({
    configFile: 'vite.config.js',
    mode: 'development'
  })
  
  await server.listen()
  console.log('Vite dev server started on http://localhost:5173')
  
  // 等待服务器启动后再启动Electron
  setTimeout(startElectron, 2000)
}

process.on('SIGINT', () => {
  if (electronProcess) {
    electronProcess.kill()
  }
  process.exit()
})

startVite()
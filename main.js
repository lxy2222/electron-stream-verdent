require('dotenv').config({ path: '.env.local' })
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const OpenAI = require('openai')

const client = new OpenAI({
  apiKey: process.env.MOONSHOT_API_KEY,
  baseURL: "https://api.moonshot.cn/v1"
})

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'))
}

ipcMain.handle('chat-stream', async (event, messages) => {
  const webContents = event.sender
  
  try {
    const stream = await client.chat.completions.create({
      model: "moonshot-v1-8k",
      messages: messages,
      stream: true
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        webContents.send('stream-chunk', content)
      }
    }
    
    webContents.send('stream-end')
    return { success: true }
  } catch (error) {
    webContents.send('stream-error', error.message)
    return { success: false, error: error.message }
  }
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

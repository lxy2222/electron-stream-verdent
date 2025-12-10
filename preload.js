const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  chatStream: (messages) => ipcRenderer.invoke('chat-stream', messages),
  onStreamChunk: (callback) => ipcRenderer.on('stream-chunk', (event, content) => callback(content)),
  onStreamEnd: (callback) => ipcRenderer.on('stream-end', () => callback()),
  onStreamError: (callback) => ipcRenderer.on('stream-error', (event, error) => callback(error))
})

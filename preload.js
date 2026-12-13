const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  connect: cfg => ipcRenderer.invoke('connect', cfg),
  request: data => ipcRenderer.invoke('request', data),
  http: url => ipcRenderer.invoke('http', url),
  pairStart: m => ipcRenderer.invoke('pair-start', m),
  pairStop: () => ipcRenderer.invoke('pair-stop'),
  pairStatus: () => ipcRenderer.invoke('pair-status'),
  httpx: url => ipcRenderer.invoke('httpx', url),
  popup: (text, pos, look) => ipcRenderer.invoke('popup', text, pos, look),
  on: fn => ipcRenderer.on('rust', (_, e) => fn(e))
});

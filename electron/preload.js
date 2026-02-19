import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // Menu events
    onMenuNewProject: (callback) => ipcRenderer.on('menu-new-project', (_event, value) => callback(value)),
    onMenuSave: (callback) => ipcRenderer.on('menu-save', (_event, value) => callback(value)),
    onMenuExport: (callback) => ipcRenderer.on('menu-export', (_event, value) => callback(value)),
    onMenuUndo: (callback) => ipcRenderer.on('menu-undo', (_event, value) => callback(value)),
    onMenuRedo: (callback) => ipcRenderer.on('menu-redo', (_event, value) => callback(value)),
    onMenuAbout: (callback) => ipcRenderer.on('menu-about', (_event, value) => callback(value)),

    // Platform info
    platform: process.platform,

    // App info
    isElectron: true
});

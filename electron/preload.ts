import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
    setAlwaysOnTop: (flag: boolean) => {
        ipcRenderer.send('set-always-on-top', flag);
    },
    setWindowSize: (width: number, height: number) => {
        ipcRenderer.send('set-window-size', width, height);
    },
});

// Type definition for TypeScript
export interface IElectronAPI {
    setAlwaysOnTop: (flag: boolean) => void;
    setWindowSize: (width: number, height: number) => void;
}

declare global {
    interface Window {
        electron: IElectronAPI;
    }
}

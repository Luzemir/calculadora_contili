import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

process.env.DIST = path.join(__dirname, '../dist');
process.env.VITE_PUBLIC = app.isPackaged
    ? process.env.DIST
    : path.join(process.env.DIST, '../public');

let mainWindow: BrowserWindow | null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 650,
        minWidth: 280,
        minHeight: 400,
        show: false,
        backgroundColor: '#0F172A',
        title: 'CONTILI - Calculadora de Mesa',
        icon: path.join(__dirname, '../Imagens/calculadora-contili.ico'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        autoHideMenuBar: true,
        resizable: true,
    });

    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });

    if (!app.isPackaged && process.env.VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    } else {
        mainWindow.loadFile(path.join(process.env.DIST!, 'index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// IPC Handlers
ipcMain.on('set-always-on-top', (_event, flag: boolean) => {
    if (mainWindow) {
        mainWindow.setAlwaysOnTop(flag);
    }
});

ipcMain.on('set-window-size', (_event, width: number, height: number) => {
    if (mainWindow) {
        mainWindow.setSize(width, height);
        // Opcional: Centralizar ou manter a posição
    }
});

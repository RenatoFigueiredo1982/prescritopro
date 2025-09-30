import { app, BrowserWindow, shell } from 'electron';
import path from 'node:path';

// ... (restante do código)

function createWindow() {
  const mainWindow = new BrowserWindow({
    // ... (largura, altura)
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });
// ... (restante do código)
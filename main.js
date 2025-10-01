import { app, BrowserWindow, shell } from 'electron';
import path from 'node:path';

// Define o caminho para a pasta 'dist' após o build do Vite.
// No modo empacotado, app.getAppPath() é a raiz do app.asar, onde 'dist' será copiado.
const VITE_DIST_PATH = path.join(app.getAppPath(), 'dist');
// O caminho para o preload script compilado (dist-electron/preload.js).
const PRELOAD_PATH = path.join(__dirname, 'preload.js'); 

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false, // Não mostrar até o conteúdo estar pronto
    title: 'Prescrito Pro',
    webPreferences: {
      preload: PRELOAD_PATH,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      // Habilita a inspeção de elementos se não estiver em produção estrita
      devTools: !app.isPackaged
    },
  });

  // Mostra a janela quando o conteúdo estiver pronto para evitar flashes brancos.
  mainWindow.on('ready-to-show', () => {
    mainWindow.show();
  });

  // Carrega o aplicativo:
  if (app.isPackaged) {
    // 📦 MODO DE PRODUÇÃO (CORREÇÃO)
    // Carrega o 'index.html' a partir do diretório de recursos do app empacotado.
    mainWindow.loadFile(path.join(VITE_DIST_PATH, 'index.html'));
  } else {
    // 💻 MODO DE DESENVOLVIMENTO
    // Carrega o servidor Vite (http://localhost:3000)
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  }

  // Configura a segurança: Abrir links externos no navegador padrão.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

// Configuração dos Eventos do Electron
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // Recria a janela no macOS quando o dock icon é clicado e não há outras janelas abertas
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Fecha a aplicação no Linux e Windows quando todas as janelas forem fechadas
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
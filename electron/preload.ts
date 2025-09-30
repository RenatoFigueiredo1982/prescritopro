import { contextBridge } from 'electron';

// Expor APIs seguras para o processo de renderização (React)
// Exemplo: contextBridge.exposeInMainWorld('electronAPI', { ... });

// Para começar, apenas garantimos que a API existe, mantendo o isolamento.
contextBridge.exposeInMainWorld('electronAPI', {
  // Poderia adicionar funções aqui (ex: ipcRenderer.invoke('open-file'))
});
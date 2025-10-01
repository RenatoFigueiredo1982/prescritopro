"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expor APIs seguras para o processo de renderização (React)
// Exemplo: contextBridge.exposeInMainWorld('electronAPI', { ... });
// Para começar, apenas garantimos que a API existe, mantendo o isolamento.
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
// Poderia adicionar funções aqui (ex: ipcRenderer.invoke('open-file'))
});

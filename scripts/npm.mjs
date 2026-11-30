// Roda o npm pelo caminho exato, sem depender da variável PATH
// (o SonarCloud aponta que um programa com o mesmo nome numa pasta do
// PATH poderia ser executado no lugar do npm de verdade).

import { join } from 'node:path'

/**
 * Comando para rodar o npm: o próprio Node + o npm-cli.js que iniciou
 * este script (o npm informa o caminho em npm_execpath).
 */
export function comandoNpm(...argumentos) {
  const npmCli = process.env.npm_execpath
  if (!npmCli) {
    console.error('Rode este comando pelo npm, na pasta do projeto: npm run instalar ou npm run dev')
    process.exit(1)
  }
  return { programa: process.execPath, argumentos: [npmCli, ...argumentos] }
}

/** Caminho completo do taskkill do Windows */
export const TASKKILL = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe')

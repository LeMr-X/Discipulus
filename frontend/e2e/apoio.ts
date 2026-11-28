import { expect, type Page } from '@playwright/test'

/** Senha de todas as contas de exemplo (database/03_dados.sql) */
export const SENHA = 'Senha@123'

export const CONTAS = {
  aluna: '2026000001', // Ana Souza
  alunoBruno: '2026000002', // Bruno Costa
  alunoInativo: '2026000006', // Felipe Almeida (acesso desativado)
  secretaria: 'roberto.lima@faculdade.edu.br',
  professora: 'juliana.prado@faculdade.edu.br',
}

/** Preenche e envia o formulário de login. */
export async function entrar(page: Page, login: string, senha = SENHA) {
  await page.goto('/login')
  await page.getByLabel('RA ou e-mail institucional').fill(login)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByRole('button', { name: /^Entrar/ }).click()
}

/** Entra e espera sair da tela de login (a sessão já está salva). */
export async function entrarComSucesso(page: Page, login: string, senha = SENHA) {
  await entrar(page, login, senha)
  await expect(page).not.toHaveURL(/\/login$/)
}

/** Link do menu principal do topo (não confundir com o link "voltar"). */
export const menu = (page: Page, nome: string) =>
  page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: nome })

/** Mensagem de erro do login (caixa vermelha). */
export const alertaLogin = (page: Page) => page.getByRole('alert')

export async function sair(page: Page) {
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL(/\/login$/)
}

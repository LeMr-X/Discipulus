import { expect, test } from '@playwright/test'
import { alertaLogin, CONTAS, entrar, SENHA } from './apoio'

// RF03 / RN04 / RNF01: autenticação e bloqueio, do navegador até a procedure do banco

test('ST01 - campos vazios mostram erro sem chamar a API', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: /^Entrar/ }).click()
  await expect(page.getByText('Informe seu RA ou e-mail.')).toBeVisible()
  await expect(page.getByText('Informe sua senha.')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('ST02 - 3 senhas erradas bloqueiam o acesso, mesmo com a senha certa depois', async ({ page }) => {
  await entrar(page, CONTAS.alunoBruno, 'errada-1')
  await expect(alertaLogin(page)).toContainText('2 tentativas restantes')

  await entrar(page, CONTAS.alunoBruno, 'errada-2')
  await expect(alertaLogin(page)).toContainText('1 tentativa restante')

  await entrar(page, CONTAS.alunoBruno, 'errada-3')
  await expect(alertaLogin(page)).toContainText('Acesso bloqueado temporariamente')

  await entrar(page, CONTAS.alunoBruno, SENHA)
  await expect(alertaLogin(page)).toContainText('Acesso bloqueado temporariamente')
  await expect(page).toHaveURL(/\/login$/)
})

test('ST03 - usuário inativo não entra', async ({ page }) => {
  await entrar(page, CONTAS.alunoInativo)
  await expect(alertaLogin(page)).toContainText('Seu acesso está desativado')
})

test('ST04 - login inexistente recebe a mesma mensagem da senha errada', async ({ page }) => {
  await entrar(page, 'nao.existe@faculdade.edu.br', 'qualquer')
  await expect(alertaLogin(page)).toContainText('RA/e-mail ou senha incorretos')
  await expect(alertaLogin(page)).not.toContainText('não existe')
})

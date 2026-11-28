import { expect, test } from '@playwright/test'
import { CONTAS, entrarComSucesso, sair } from './apoio'

// RF05 / RN02 / RNF04: o aluno vê o próprio boletim e só a área dele

test('ST05 - aluna entra com o RA e vê o boletim com média e situação', async ({ page }) => {
  await entrarComSucesso(page, CONTAS.aluna)

  await expect(page).toHaveURL(/\/aluno$/)
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()

  const banco = page.getByRole('row', { name: /Banco de Dados/ })
  await expect(banco).toContainText('8,5')
  await expect(banco).toContainText('8,17')
  await expect(banco).toContainText('Aprovado')

  await expect(page.getByRole('row', { name: /Garantia e Qualidade de Software/ })).toContainText('Em andamento')

  await sair(page)
})

test('ST06 - aluno não consegue abrir a área do funcionário pelo endereço', async ({ page }) => {
  await entrarComSucesso(page, CONTAS.aluna)
  await expect(page).toHaveURL(/\/aluno$/)

  await page.goto('/funcionario/alunos')
  await expect(page).toHaveURL(/\/aluno$/)
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()
})

test('ST07 - sem login, qualquer página volta para o login', async ({ page }) => {
  await page.goto('/aluno')
  await expect(page).toHaveURL(/\/login$/)
})

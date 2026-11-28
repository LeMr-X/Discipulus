import { expect, test } from '@playwright/test'
import { CONTAS, entrar, entrarComSucesso, menu } from './apoio'

// RF01 / RF02 / RF07 / RNF02 / RNF04: fluxo da secretaria

test('ST08 - secretaria cadastra aluno: RA gerado, matrícula ativa e login funcionando', async ({ page }) => {
  await entrar(page, CONTAS.secretaria)
  await expect(page).toHaveURL(/\/funcionario\/alunos$/)

  // Secretaria não lança notas: a aba nem aparece
  await expect(menu(page, 'Notas')).toHaveCount(0)

  await page.getByRole('button', { name: 'Novo aluno' }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Nome completo').fill('Teste Sistema Playwright')
  await form.getByLabel('CPF').fill('98765432100')
  await expect(form.getByLabel('CPF')).toHaveValue('987.654.321-00') // máscara
  await form.getByLabel('E-mail').fill('teste.sistema@aluno.edu.br')
  await form.getByLabel('Curso').selectOption({ label: 'Ciência da Computação' })
  await form.getByLabel('Senha inicial').fill('Inicial@2026')
  await form.getByRole('button', { name: 'Cadastrar aluno' }).click()

  // Vai para a página do aluno novo
  await expect(page.getByRole('heading', { name: /Teste Sistema Playwright/ })).toBeVisible()
  const ra = (await page.getByText(/^RA \d{10}/).first().innerText()).match(/\d{10}/)![0]
  expect(ra).toMatch(new RegExp(`^${new Date().getFullYear()}\\d{6}$`))
  await expect(page.getByRole('combobox', { name: 'Situação da matrícula' })).toHaveValue('ATIVA')

  // A busca encontra o aluno novo
  await menu(page, 'Alunos').click()
  await page.getByLabel('Buscar alunos').fill('Playwright')
  await expect(page.getByRole('link', { name: /Teste Sistema Playwright/ })).toBeVisible()

  // O aluno novo consegue entrar com o RA e a senha inicial
  await page.getByRole('button', { name: 'Sair' }).click()
  await entrar(page, ra, 'Inicial@2026')
  await expect(page.getByRole('heading', { name: 'Olá, Teste' })).toBeVisible()
})

test('ST09 - CPF repetido é recusado e nada é gravado', async ({ page }) => {
  await entrar(page, CONTAS.secretaria)
  await page.getByRole('button', { name: 'Novo aluno' }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Nome completo').fill('Cópia da Ana')
  await form.getByLabel('CPF').fill('12345678901') // CPF da Ana Souza
  await form.getByLabel('E-mail').fill('copia.ana@aluno.edu.br')
  await form.getByLabel('Senha inicial').fill('Inicial@2026')
  await form.getByRole('button', { name: 'Cadastrar aluno' }).click()

  await expect(form.getByRole('alert')).toHaveText('Já existe um aluno com este CPF.')
  await form.getByRole('button', { name: 'Cancelar' }).click()

  await page.getByLabel('Buscar alunos').fill('Cópia da Ana')
  await expect(page.getByText('Nenhum aluno encontrado')).toBeVisible()
  await expect(page.getByText('0 alunos encontrados')).toBeVisible()
})

test('ST10 - trancar a matrícula grava no histórico e bloqueia notas', async ({ page }) => {
  await entrar(page, CONTAS.secretaria)
  await page.getByLabel('Buscar alunos').fill('Eduarda')
  await page.getByRole('link', { name: /Eduarda Rocha/ }).click()

  await page.getByRole('combobox', { name: 'Situação da matrícula' }).selectOption('TRANCADA')
  await expect(page.getByText('Situação da matrícula atualizada.')).toBeVisible()

  // A professora vê a matrícula trancada na planilha, com os campos travados
  await page.getByRole('button', { name: 'Sair' }).click()
  await entrarComSucesso(page, CONTAS.professora)
  await page.goto('/funcionario/notas?curso=1&disciplina=1') // Ciência da Computação · Algoritmos
  await expect(page.getByText('Matrícula trancada')).toBeVisible()
  await expect(page.getByLabel('A1 de Eduarda Rocha')).toBeDisabled()
})

import { expect, test } from '@playwright/test'
import { CONTAS, entrar, entrarComSucesso, menu } from './apoio'

// RF04 / RN01 / RN02 / RNF04: lançamento de notas pela professora

test('ST11 - professora lança notas, a média e a situação mudam e ficam gravadas', async ({ page }) => {
  await entrar(page, CONTAS.professora)
  // Professor começa direto no lançamento de notas
  await expect(page).toHaveURL(/\/funcionario\/notas$/)

  await page.getByLabel('Curso').selectOption({ label: 'Ciência da Computação' })
  await page.getByLabel('Disciplina').selectOption({ label: '5º sem. · Garantia e Qualidade de Software' })

  const linhaAna = page.getByRole('row', { name: /Ana Souza/ })
  await expect(linhaAna).toContainText('Em andamento')

  await page.getByLabel('A2 de Ana Souza').fill('8')
  await page.getByLabel('A2 de Ana Souza').press('Enter')
  await page.getByLabel('A3 de Ana Souza').fill('9')
  await page.getByLabel('A3 de Ana Souza').press('Tab')

  // (6,5 + 8 + 9) / 3 = 7,83 → aprovada
  await expect(linhaAna).toContainText('7,83')
  await expect(linhaAna).toContainText('Aprovado')

  // Recarregando, as notas continuam lá (estão no banco)
  await page.reload()
  await expect(page.getByLabel('A2 de Ana Souza')).toHaveValue('8,0')
  await expect(page.getByRole('row', { name: /Ana Souza/ })).toContainText('Aprovado')
})

test('ST12 - nota fora da escala é recusada e não é gravada', async ({ page }) => {
  await entrarComSucesso(page, CONTAS.professora)
  await page.goto('/funcionario/notas?curso=1&disciplina=3')

  const campo = page.getByLabel('A2 de Bruno Costa')
  await campo.fill('11')
  await campo.press('Tab')
  await expect(page.getByText('Nota inválida')).toBeVisible()
  await expect(campo).toHaveAttribute('aria-invalid', 'true')

  await page.reload()
  await expect(page.getByLabel('A2 de Bruno Costa')).toHaveValue('')
})

test('ST13 - professora consulta alunos, mas não pode cadastrar', async ({ page }) => {
  await entrar(page, CONTAS.professora)
  await menu(page, 'Alunos').click()
  await expect(page.getByRole('link', { name: /Ana Souza/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Novo aluno' })).toHaveCount(0)
})

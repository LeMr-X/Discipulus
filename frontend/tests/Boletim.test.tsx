import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Boletim } from '../src/components/Boletim'

const linhas = [
  { disciplina: 'Banco de Dados', semestre: 3, a1: 8.5, a2: 7, a3: 9, media: 8.17, situacao: 'APROVADO' as const },
  { disciplina: 'Algoritmos', semestre: 1, a1: 5, a2: 6, a3: 4.5, media: 5.17, situacao: 'REPROVADO' as const },
  { disciplina: 'Qualidade de Software', semestre: 5, a1: 6.5, a2: null, a3: null, media: 6.5, situacao: 'EM ANDAMENTO' as const },
]

describe('Boletim', () => {
  it('mostra aviso quando não há notas', () => {
    render(<Boletim linhas={[]} />)
    expect(screen.getByText('Nenhuma nota lançada ainda.')).toBeInTheDocument()
  })

  it('mostra notas, média e situação de cada disciplina', () => {
    render(<Boletim linhas={linhas} />)
    const tabela = screen.getByRole('table')
    const banco = within(tabela).getByText('Banco de Dados').closest('tr')!
    expect(within(banco).getByText('8,5')).toBeInTheDocument()
    expect(within(banco).getByText('8,17')).toBeInTheDocument()
    expect(within(banco).getByText('Aprovado')).toBeInTheDocument()

    expect(within(tabela).getByText('Reprovado')).toBeInTheDocument()
    expect(within(tabela).getByText('Em andamento')).toBeInTheDocument()
  })

  it('destaca em vermelho notas abaixo de 7 e mostra traço quando falta nota', () => {
    render(<Boletim linhas={linhas} />)
    const tabela = screen.getByRole('table')
    const qualidade = within(tabela).getByText('Qualidade de Software').closest('tr')!
    expect(within(qualidade).getAllByText('—')).toHaveLength(2)
    expect(within(qualidade).getAllByText('6,5')[0]).toHaveClass('text-danger')
    expect(within(tabela).getByText('8,5')).not.toHaveClass('text-danger')
  })
})

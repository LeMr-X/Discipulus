import { describe, expect, it } from 'vitest'
import type { Cargo, Usuario } from '../src/api/types'
import { pode } from '../src/lib/permissoes'

const funcionario = (cargo: Cargo): Usuario => ({
  idUsuario: 1,
  login: 'x@faculdade.edu.br',
  perfil: 'FUNCIONARIO',
  nome: 'Fulano',
  ra: null,
  cargo,
  idAluno: null,
})

describe('permissões na tela (mesma tabela do back-end)', () => {
  it.each([
    ['SECRETARIA', true, false],
    ['PROFESSOR', false, true],
    ['COORDENADOR', true, true],
    ['ADMINISTRADOR', true, true],
  ] as const)('%s: cadastros=%s, notas=%s', (cargo, cadastros, notas) => {
    expect(pode(funcionario(cargo), 'cadastros')).toBe(cadastros)
    expect(pode(funcionario(cargo), 'notas')).toBe(notas)
    expect(pode(funcionario(cargo), 'consultar')).toBe(true)
  })

  it('aluno e visitante não têm permissões de funcionário', () => {
    const aluna: Usuario = { ...funcionario('SECRETARIA'), perfil: 'ALUNO', cargo: null, idAluno: 1 }
    expect(pode(aluna, 'consultar')).toBe(false)
    expect(pode(null, 'consultar')).toBe(false)
  })
})

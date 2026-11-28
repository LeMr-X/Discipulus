import { describe, expect, it } from 'vitest'
import {
  calcularSituacao,
  formatCep,
  formatCpf,
  formatNota,
  formatTelefone,
  iniciais,
  lerNota,
  pluralizar,
  primeiroNome,
} from '../src/lib/format'

describe('lerNota (RN01: escala de 0,00 a 10,00 com até 2 casas)', () => {
  it.each([
    ['7,5', 7.5],
    ['7.5', 7.5],
    ['0', 0],
    ['10', 10],
    ['9,25', 9.25],
    [' 8 ', 8],
  ])('aceita "%s"', (texto, valor) => {
    expect(lerNota(texto)).toEqual({ ok: true, valor })
  })

  it('campo vazio significa apagar a nota', () => {
    expect(lerNota('')).toEqual({ ok: true, valor: null })
    expect(lerNota('   ')).toEqual({ ok: true, valor: null })
  })

  it.each(['10,5', '11', '-1', '7,333', 'abc', '7,', ',5', '100'])('recusa "%s"', (texto) => {
    expect(lerNota(texto)).toEqual({ ok: false })
  })
})

describe('calcularSituacao (RN02: mesma regra da view vw_boletim)', () => {
  it('aprova com média 7,00 exata', () => {
    expect(calcularSituacao([7, 7, 7])).toEqual({ media: 7, situacao: 'APROVADO' })
  })

  it('reprova com média abaixo de 7,00', () => {
    expect(calcularSituacao([6.99, 7, 7])).toEqual({ media: 7, situacao: 'APROVADO' }) // arredonda para 7,00
    expect(calcularSituacao([5, 6, 4.5])).toEqual({ media: 5.17, situacao: 'REPROVADO' })
  })

  it('fica em andamento com menos de 3 notas', () => {
    expect(calcularSituacao([9, null, null])).toEqual({ media: 9, situacao: 'EM ANDAMENTO' })
  })

  it('sem notas não tem média nem situação', () => {
    expect(calcularSituacao([null, null, null])).toEqual({ media: null, situacao: null })
  })
})

describe('máscaras dos formulários', () => {
  it('formata CPF enquanto digita', () => {
    expect(formatCpf('123')).toBe('123')
    expect(formatCpf('1234567')).toBe('123.456.7')
    expect(formatCpf('12345678901')).toBe('123.456.789-01')
    expect(formatCpf('123.456.789-0199')).toBe('123.456.789-01')
  })

  it('formata telefone fixo e celular', () => {
    expect(formatTelefone('')).toBe('')
    expect(formatTelefone('48')).toBe('(48')
    expect(formatTelefone('4833')).toBe('(48) 33')
    expect(formatTelefone('4833334444')).toBe('(48) 3333-4444')
    expect(formatTelefone('48999990001')).toBe('(48) 99999-0001')
  })

  it('formata CEP', () => {
    expect(formatCep('880')).toBe('880')
    expect(formatCep('88010000')).toBe('88010-000')
  })
})

describe('textos', () => {
  it('formata notas em pt-BR e mostra traço quando não há nota', () => {
    expect(formatNota(7.5)).toBe('7,5')
    expect(formatNota(8.17)).toBe('8,17')
    expect(formatNota(null)).toBe('—')
  })

  it('pluraliza', () => {
    expect(pluralizar(1, 'aluno', 'alunos')).toBe('1 aluno')
    expect(pluralizar(0, 'aluno', 'alunos')).toBe('0 alunos')
    expect(pluralizar(3, 'aluno', 'alunos')).toBe('3 alunos')
  })

  it('tira iniciais e primeiro nome', () => {
    expect(iniciais('Ana Souza')).toBe('AS')
    expect(iniciais('  maria da silva  ')).toBe('MS')
    expect(iniciais('Jo')).toBe('J')
    expect(primeiroNome('  Camila Ferreira')).toBe('Camila')
  })
})

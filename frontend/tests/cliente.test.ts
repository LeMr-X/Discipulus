import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErroApi, mensagemDe, requisitar } from '../src/api/cliente'
import { useAuth } from '../src/auth/store'

const ana = { idUsuario: 5, login: '2026000001', perfil: 'ALUNO' as const, nome: 'Ana Souza', ra: '2026000001', cargo: null, idAluno: 1 }

function respostaFalsa(status: number, corpo?: unknown) {
  return vi.fn().mockResolvedValue(
    new Response(corpo === undefined ? null : JSON.stringify(corpo), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  useAuth.getState().sair()
})

describe('requisitar (chamadas à API)', () => {
  it('manda o token do usuário logado e devolve o JSON', async () => {
    useAuth.getState().entrar(ana, 'token-abc')
    const fetchFalso = respostaFalsa(200, { ok: 1 })
    vi.stubGlobal('fetch', fetchFalso)

    expect(await requisitar('GET', '/cursos')).toEqual({ ok: 1 })
    const [url, init] = fetchFalso.mock.calls[0]
    expect(url).toBe('/api/cursos')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer token-abc' })
  })

  it('envia o corpo em JSON', async () => {
    const fetchFalso = respostaFalsa(201, { idCurso: 9 })
    vi.stubGlobal('fetch', fetchFalso)
    await requisitar('POST', '/cursos', { nome: 'Direito' })
    expect(fetchFalso.mock.calls[0][1]).toMatchObject({ method: 'POST', body: '{"nome":"Direito"}' })
  })

  it('204 não tem corpo', async () => {
    vi.stubGlobal('fetch', respostaFalsa(204))
    expect(await requisitar('DELETE', '/alunos/1')).toBeUndefined()
  })

  it('erro da API vira ErroApi com a mensagem do servidor', async () => {
    vi.stubGlobal('fetch', respostaFalsa(409, { erro: 'Já existe um aluno com este CPF.' }))
    const erro = await requisitar('POST', '/alunos', {}).catch((e) => e)
    expect(erro).toBeInstanceOf(ErroApi)
    expect(erro).toMatchObject({ status: 409, message: 'Já existe um aluno com este CPF.' })
  })

  it('sessão expirada (401) desloga o usuário', async () => {
    useAuth.getState().entrar(ana, 'token-velho')
    vi.stubGlobal('fetch', respostaFalsa(401, { erro: 'Sessão inválida' }))
    const erro = await requisitar('GET', '/alunos/1/painel').catch((e) => e)
    expect(erro.message).toBe('Sua sessão expirou. Entre novamente.')
    expect(useAuth.getState().usuario).toBeNull()
  })

  it('servidor fora do ar vira mensagem de conexão', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const erro = await requisitar('GET', '/cursos').catch((e) => e)
    expect(erro).toMatchObject({ status: 0, message: 'Não foi possível conectar ao servidor.' })
  })

  it('mensagemDe tira o texto de qualquer erro', () => {
    expect(mensagemDe(new Error('falhou'))).toBe('falhou')
    expect(mensagemDe('???')).toBe('Algo deu errado.')
  })
})

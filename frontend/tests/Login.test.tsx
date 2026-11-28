import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../src/auth/store'
import { Login } from '../src/pages/Login'

// A tela de login conversa com a API: aqui ela é trocada por uma versão falsa
const loginFalso = vi.fn()
vi.mock('../src/api', () => ({ api: { login: (...args: unknown[]) => loginFalso(...args) } }))

function abrirLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/aluno" element={<p>Painel do aluno</p>} />
        <Route path="/funcionario" element={<p>Área do funcionário</p>} />
      </Routes>
    </MemoryRouter>,
  )
  const usuario = userEvent.setup()
  return {
    usuario,
    async entrar(login: string, senha: string) {
      if (login) await usuario.type(screen.getByLabelText('RA ou e-mail institucional'), login)
      if (senha) await usuario.type(screen.getByLabelText('Senha'), senha)
      await usuario.click(screen.getByRole('button', { name: /entrar/i }))
    },
  }
}

beforeEach(() => {
  loginFalso.mockReset()
  useAuth.getState().sair()
})

describe('Tela de login', () => {
  it('pede login e senha antes de chamar a API', async () => {
    const tela = abrirLogin()
    await tela.entrar('', '')
    expect(screen.getByText('Informe seu RA ou e-mail.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
    expect(loginFalso).not.toHaveBeenCalled()
  })

  it('aluno com senha certa vai para o painel do aluno', async () => {
    loginFalso.mockResolvedValue({
      ok: true,
      token: 't',
      usuario: { idUsuario: 5, login: '2026000001', perfil: 'ALUNO', nome: 'Ana Souza', ra: '2026000001', cargo: null, idAluno: 1 },
    })
    const tela = abrirLogin()
    await tela.entrar('2026000001', 'Senha@123')
    expect(loginFalso).toHaveBeenCalledWith('2026000001', 'Senha@123')
    expect(await screen.findByText('Painel do aluno')).toBeInTheDocument()
    expect(useAuth.getState().token).toBe('t')
  })

  it('funcionário vai para a área do funcionário', async () => {
    loginFalso.mockResolvedValue({
      ok: true,
      token: 't',
      usuario: { idUsuario: 3, login: 'juliana.prado@faculdade.edu.br', perfil: 'FUNCIONARIO', nome: 'Juliana Prado', ra: null, cargo: 'PROFESSOR', idAluno: null },
    })
    const tela = abrirLogin()
    await tela.entrar('juliana.prado@faculdade.edu.br', 'Senha@123')
    expect(await screen.findByText('Área do funcionário')).toBeInTheDocument()
  })

  it('senha errada mostra quantas tentativas restam e limpa a senha', async () => {
    loginFalso.mockResolvedValue({ ok: false, motivo: 'SENHA_INVALIDA', tentativasRestantes: 2 })
    const tela = abrirLogin()
    await tela.entrar('2026000002', 'errada')
    expect(await screen.findByRole('alert')).toHaveTextContent('2 tentativas restantes antes do bloqueio temporário.')
    expect(screen.getByLabelText('Senha')).toHaveValue('')
  })

  it('login inexistente não revela que o usuário não existe', async () => {
    loginFalso.mockResolvedValue({ ok: false, motivo: 'USUARIO_INEXISTENTE' })
    const tela = abrirLogin()
    await tela.entrar('ninguem', 'x')
    expect(await screen.findByRole('alert')).toHaveTextContent('RA/e-mail ou senha incorretos')
  })

  it('usuário bloqueado vê até quando', async () => {
    loginFalso.mockResolvedValue({ ok: false, motivo: 'USUARIO_BLOQUEADO', bloqueadoAte: '2026-11-28T14:15:00' })
    const tela = abrirLogin()
    await tela.entrar('2026000002', 'errada')
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Acesso bloqueado temporariamente')
    expect(alerta).toHaveTextContent('14:15')
  })

  it('usuário inativo é orientado a procurar a secretaria', async () => {
    loginFalso.mockResolvedValue({ ok: false, motivo: 'USUARIO_INATIVO' })
    const tela = abrirLogin()
    await tela.entrar('2026000006', 'Senha@123')
    expect(await screen.findByRole('alert')).toHaveTextContent('Procure a secretaria acadêmica para reativar.')
  })

  it('botão de conta de teste preenche os campos', async () => {
    const tela = abrirLogin()
    await tela.usuario.click(screen.getByRole('button', { name: 'Secretaria' }))
    expect(screen.getByLabelText('RA ou e-mail institucional')).toHaveValue('roberto.lima@faculdade.edu.br')
    expect(screen.getByLabelText('Senha')).toHaveValue('Senha@123')
  })
})

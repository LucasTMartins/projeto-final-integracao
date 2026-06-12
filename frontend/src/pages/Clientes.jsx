import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '../services/apiClient';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);

  const [editando, setEditando] = useState(null);
  const [editNome, setEditNome] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [excluindo, setExcluindo] = useState(null);
  const [deletando, setDeletando] = useState(false);

  async function carregar() {
    const { data } = await apiClient.get('/clientes');
    setClientes(data);
  }

  useEffect(() => { carregar(); }, []);

  async function cadastrar(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/clientes', { nome });
      setNome('');
      await carregar();
      toast.success('Cliente cadastrado!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  }

  function abrirEdicao(c) {
    setEditando(c);
    setEditNome(c.nome);
  }

  async function salvarEdicao(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      await apiClient.put(`/clientes/${editando.id}`, { nome: editNome });
      setEditando(null);
      await carregar();
      toast.success('Cliente atualizado!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao atualizar');
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarExclusao() {
    setDeletando(true);
    try {
      await apiClient.delete(`/clientes/${excluindo.id}`);
      setExcluindo(null);
      await carregar();
      toast.success('Cliente removido!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao remover');
    } finally {
      setDeletando(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Clientes</h1>
      </div>

      <div className="card">
        <p className="card-title">Novo Cliente</p>
        <form onSubmit={cadastrar} className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label>Nome</label>
            <input
              className="input"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome do cliente"
              required
            />
          </div>
          <div className="form-group" style={{ flex: '0 0 auto' }}>
            <label style={{ visibility: 'hidden' }}>Ação</label>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" /> Salvando...</> : '+ Cadastrar'}
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Cadastrado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr><td colSpan={4}><EmptyState icon="👥" message="Nenhum cliente cadastrado" hint="Adicione o primeiro cliente acima." /></td></tr>
              ) : clientes.map((c) => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--color-text-muted)', width: 60 }}>#{c.id}</td>
                  <td><strong>{c.nome}</strong></td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{new Date(c.created_at).toLocaleString('pt-BR')}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => abrirEdicao(c)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setExcluindo(c)}>Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editando && (
        <Modal
          title={`Editar Cliente #${editando.id}`}
          onClose={() => setEditando(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setEditando(null)} disabled={salvando}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvarEdicao} disabled={salvando}>
                {salvando ? <><span className="spinner" /> Salvando...</> : 'Salvar'}
              </button>
            </>
          }
        >
          <form onSubmit={salvarEdicao} className="form-group">
            <label>Nome</label>
            <input
              className="input"
              value={editNome}
              onChange={(e) => setEditNome(e.target.value)}
              autoFocus
              required
            />
          </form>
        </Modal>
      )}

      {excluindo && (
        <ConfirmDialog
          title="Excluir Cliente"
          message={`Tem certeza que deseja excluir o cliente "${excluindo.nome}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onConfirm={confirmarExclusao}
          onCancel={() => setExcluindo(null)}
          loading={deletando}
        />
      )}
    </div>
  );
}

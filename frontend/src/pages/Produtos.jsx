import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '../services/apiClient';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

const FORM_VAZIO = { descricao: '', valor: '', estoque: '' };

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [loading, setLoading] = useState(false);

  const [editando, setEditando] = useState(null);
  const [editForm, setEditForm] = useState(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);

  const [excluindo, setExcluindo] = useState(null);
  const [deletando, setDeletando] = useState(false);

  async function carregar() {
    const { data } = await apiClient.get('/produtos');
    setProdutos(data);
  }

  useEffect(() => { carregar(); }, []);

  async function cadastrar(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/produtos', {
        descricao: form.descricao,
        valor: Number(form.valor),
        estoque: Number(form.estoque) || 0,
      });
      setForm(FORM_VAZIO);
      await carregar();
      toast.success('Produto cadastrado!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  }

  function abrirEdicao(p) {
    setEditando(p);
    setEditForm({ descricao: p.descricao, valor: p.valor, estoque: p.estoque });
  }

  async function salvarEdicao(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      await apiClient.put(`/produtos/${editando.id}`, {
        descricao: editForm.descricao,
        valor: Number(editForm.valor),
        estoque: Number(editForm.estoque) || 0,
      });
      setEditando(null);
      await carregar();
      toast.success('Produto atualizado!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao atualizar');
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarExclusao() {
    setDeletando(true);
    try {
      await apiClient.delete(`/produtos/${excluindo.id}`);
      setExcluindo(null);
      await carregar();
      toast.success('Produto removido!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao remover');
    } finally {
      setDeletando(false);
    }
  }

  const fmt = (v) => `R$ ${Number(v).toFixed(2)}`;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Produtos</h1>
      </div>

      <div className="card">
        <p className="card-title">Novo Produto</p>
        <form onSubmit={cadastrar} className="form-row">
          <div className="form-group" style={{ flex: 3 }}>
            <label>Descrição</label>
            <input className="input" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Nome do produto" required />
          </div>
          <div className="form-group">
            <label>Valor (R$)</label>
            <input className="input" type="number" step="0.01" min="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} placeholder="0,00" required />
          </div>
          <div className="form-group">
            <label>Estoque</label>
            <input className="input" type="number" min="0" value={form.estoque} onChange={(e) => setForm({ ...form, estoque: e.target.value })} placeholder="0" />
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
                <th>Descrição</th>
                <th>Valor</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.length === 0 ? (
                <tr><td colSpan={5}><EmptyState icon="📦" message="Nenhum produto cadastrado" hint="Adicione o primeiro produto acima." /></td></tr>
              ) : produtos.map((p) => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--color-text-muted)', width: 60 }}>#{p.id}</td>
                  <td><strong>{p.descricao}</strong></td>
                  <td>{fmt(p.valor)}</td>
                  <td>
                    <span className="badge badge-estoque">{p.estoque} un.</span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => abrirEdicao(p)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setExcluindo(p)}>Excluir</button>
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
          title={`Editar Produto #${editando.id}`}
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
          <form onSubmit={salvarEdicao} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label>Descrição</label>
              <input className="input" value={editForm.descricao} onChange={(e) => setEditForm({ ...editForm, descricao: e.target.value })} autoFocus required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Valor (R$)</label>
                <input className="input" type="number" step="0.01" min="0.01" value={editForm.valor} onChange={(e) => setEditForm({ ...editForm, valor: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Estoque</label>
                <input className="input" type="number" min="0" value={editForm.estoque} onChange={(e) => setEditForm({ ...editForm, estoque: e.target.value })} />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {excluindo && (
        <ConfirmDialog
          title="Excluir Produto"
          message={`Tem certeza que deseja excluir "${excluindo.descricao}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onConfirm={confirmarExclusao}
          onCancel={() => setExcluindo(null)}
          loading={deletando}
        />
      )}
    </div>
  );
}

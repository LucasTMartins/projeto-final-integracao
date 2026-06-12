import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import apiClient from '../services/apiClient';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const FORM_VAZIO = { id_cliente: '', urgente: false, itens: [{ id_produto: '', quantidade: 1 }] };

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);
  const [loading, setLoading] = useState(false);

  async function carregar() {
    const [p, c, pr] = await Promise.all([
      apiClient.get('/pedidos'),
      apiClient.get('/clientes'),
      apiClient.get('/produtos'),
    ]);
    setPedidos(p.data);
    setClientes(c.data);
    setProdutos(pr.data);
  }

  useEffect(() => { carregar(); }, []);

  function adicionarItem() {
    setForm({ ...form, itens: [...form.itens, { id_produto: '', quantidade: 1 }] });
  }

  function atualizarItem(i, campo, valor) {
    const itens = [...form.itens];
    itens[i] = { ...itens[i], [campo]: valor };
    setForm({ ...form, itens });
  }

  function removerItem(i) {
    setForm({ ...form, itens: form.itens.filter((_, idx) => idx !== i) });
  }

  async function criar(e) {
    e.preventDefault();
    if (form.itens.some((it) => !it.id_produto)) {
      toast.error('Selecione um produto em todos os itens');
      return;
    }
    setLoading(true);
    try {
      await apiClient.post('/pedidos', {
        id_cliente: Number(form.id_cliente),
        urgente: form.urgente,
        itens: form.itens.map((it) => ({ id_produto: Number(it.id_produto), quantidade: Number(it.quantidade) })),
      });
      setMostrarForm(false);
      setForm(FORM_VAZIO);
      await carregar();
      toast.success('Pedido criado!');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao criar pedido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Pedidos</h1>
        <button className="btn btn-primary" onClick={() => setMostrarForm(!mostrarForm)}>
          {mostrarForm ? '✕ Fechar' : '+ Novo Pedido'}
        </button>
      </div>

      {mostrarForm && (
        <div className="card">
          <p className="card-title">Criar Pedido</p>
          <form onSubmit={criar} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-row">
              <div className="form-group" style={{ flex: 2 }}>
                <label>Cliente</label>
                <select className="input" value={form.id_cliente} onChange={(e) => setForm({ ...form, id_cliente: e.target.value })} required>
                  <option value="">Selecione um cliente...</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: '0 0 auto', justifyContent: 'center' }}>
                <label style={{ visibility: 'hidden' }}>Urgente</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 0' }}>
                  <input
                    type="checkbox"
                    checked={form.urgente}
                    onChange={(e) => setForm({ ...form, urgente: e.target.checked })}
                    style={{ width: 16, height: 16 }}
                  />
                  <span style={{ fontWeight: 600, fontSize: 13, color: form.urgente ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                    {form.urgente ? '🔴 Urgente' : 'Urgente'}
                  </span>
                </label>
              </div>
            </div>

            <div>
              <div className="items-header">
                <strong style={{ fontSize: 13 }}>Itens do Pedido</strong>
                <button type="button" className="btn btn-ghost btn-sm" onClick={adicionarItem}>+ Adicionar item</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {form.itens.map((item, i) => (
                  <div key={i} className="form-row">
                    <div className="form-group" style={{ flex: 3 }}>
                      {i === 0 && <label>Produto</label>}
                      <select className="input" value={item.id_produto} onChange={(e) => atualizarItem(i, 'id_produto', e.target.value)} required>
                        <option value="">Selecione um produto...</option>
                        {produtos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.descricao} — R$ {Number(p.valor).toFixed(2)} (estoque: {p.estoque})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: '0 0 100px' }}>
                      {i === 0 && <label>Qtd.</label>}
                      <input className="input" type="number" min="1" value={item.quantidade} onChange={(e) => atualizarItem(i, 'quantidade', e.target.value)} />
                    </div>
                    {form.itens.length > 1 && (
                      <div className="form-group" style={{ flex: '0 0 auto' }}>
                        {i === 0 && <label style={{ visibility: 'hidden' }}>X</label>}
                        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => removerItem(i)} title="Remover item">✕</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => { setMostrarForm(false); setForm(FORM_VAZIO); }}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" /> Criando...</> : 'Criar Pedido'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Data</th>
                <th>Status</th>
                <th>Urgente</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.length === 0 ? (
                <tr><td colSpan={6}><EmptyState icon="🛒" message="Nenhum pedido encontrado" hint="Crie o primeiro pedido acima." /></td></tr>
              ) : pedidos.map((p) => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--color-text-muted)', width: 60 }}>#{p.id}</td>
                  <td><strong>{p.cliente_nome}</strong></td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{new Date(p.data).toLocaleString('pt-BR')}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>
                    <span className={`urgente-tag ${p.urgente ? 'urgente-yes' : 'urgente-no'}`}>
                      {p.urgente ? '🔴 Sim' : '— Não'}
                    </span>
                  </td>
                  <td>
                    <Link to={`/pedidos/${p.id}`} className="btn btn-ghost btn-sm">Ver detalhes</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

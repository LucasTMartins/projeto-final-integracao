import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';

const STATUS_COR = {
  PENDENTE: '#f0ad4e',
  APROVADO: '#5cb85c',
  CANCELADO: '#d9534f',
};

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({ id_cliente: '', urgente: false, itens: [{ id_produto: '', quantidade: 1 }] });
  const [erro, setErro] = useState('');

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
    setErro('');
    try {
      await apiClient.post('/pedidos', {
        id_cliente: Number(form.id_cliente),
        urgente: form.urgente,
        itens: form.itens.map((it) => ({ id_produto: Number(it.id_produto), quantidade: Number(it.quantidade) })),
      });
      setMostrarForm(false);
      setForm({ id_cliente: '', urgente: false, itens: [{ id_produto: '', quantidade: 1 }] });
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao criar pedido');
    }
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Pedidos</h2>
      <button onClick={() => setMostrarForm(!mostrarForm)} style={{ marginBottom: '1rem' }}>
        {mostrarForm ? 'Fechar Formulário' : '+ Novo Pedido'}
      </button>

      {mostrarForm && (
        <form onSubmit={criar} style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <label>Cliente: </label>
            <select value={form.id_cliente} onChange={(e) => setForm({ ...form, id_cliente: e.target.value })} required>
              <option value="">Selecione...</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <label>
              <input type="checkbox" checked={form.urgente} onChange={(e) => setForm({ ...form, urgente: e.target.checked })} />
              {' '}Pedido urgente
            </label>
          </div>
          <div>
            <strong>Itens:</strong>
            {form.itens.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                <select value={item.id_produto} onChange={(e) => atualizarItem(i, 'id_produto', e.target.value)} required>
                  <option value="">Produto...</option>
                  {produtos.map((p) => <option key={p.id} value={p.id}>{p.descricao} (R$ {Number(p.valor).toFixed(2)})</option>)}
                </select>
                <input
                  type="number" min="1" value={item.quantidade}
                  onChange={(e) => atualizarItem(i, 'quantidade', e.target.value)}
                  style={{ width: '70px' }}
                />
                {form.itens.length > 1 && <button type="button" onClick={() => removerItem(i)}>✕</button>}
              </div>
            ))}
            <button type="button" onClick={adicionarItem} style={{ marginTop: '0.5rem' }}>+ Item</button>
          </div>
          {erro && <p style={{ color: 'red' }}>{erro}</p>}
          <button type="submit" style={{ marginTop: '0.8rem' }}>Criar Pedido</button>
        </form>
      )}

      <table border="1" cellPadding="6" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Cliente</th><th>Data</th><th>Status</th><th>Urgente</th><th>Ações</th></tr>
        </thead>
        <tbody>
          {pedidos.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.cliente_nome}</td>
              <td>{new Date(p.data).toLocaleString('pt-BR')}</td>
              <td style={{ background: STATUS_COR[p.status], color: '#fff', fontWeight: 'bold', textAlign: 'center' }}>
                {p.status}
              </td>
              <td style={{ textAlign: 'center' }}>{p.urgente ? '🔴 Sim' : 'Não'}</td>
              <td><Link to={`/pedidos/${p.id}`}>Ver detalhes</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

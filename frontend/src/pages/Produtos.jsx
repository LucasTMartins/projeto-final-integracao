import { useEffect, useState } from 'react';
import apiClient from '../services/apiClient';

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState({ descricao: '', valor: '', estoque: '' });
  const [erro, setErro] = useState('');

  async function carregar() {
    const { data } = await apiClient.get('/produtos');
    setProdutos(data);
  }

  useEffect(() => { carregar(); }, []);

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    try {
      await apiClient.post('/produtos', {
        descricao: form.descricao,
        valor: Number(form.valor),
        estoque: Number(form.estoque),
      });
      setForm({ descricao: '', valor: '', estoque: '' });
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao cadastrar');
    }
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Produtos</h2>
      <form onSubmit={cadastrar} style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          placeholder="Descrição"
          required
          style={{ padding: '0.4rem', flex: 2 }}
        />
        <input
          type="number"
          step="0.01"
          value={form.valor}
          onChange={(e) => setForm({ ...form, valor: e.target.value })}
          placeholder="Valor (R$)"
          required
          style={{ padding: '0.4rem', width: '120px' }}
        />
        <input
          type="number"
          value={form.estoque}
          onChange={(e) => setForm({ ...form, estoque: e.target.value })}
          placeholder="Estoque"
          style={{ padding: '0.4rem', width: '100px' }}
        />
        <button type="submit">Cadastrar</button>
      </form>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      <table border="1" cellPadding="6" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Descrição</th><th>Valor</th><th>Estoque</th></tr>
        </thead>
        <tbody>
          {produtos.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.descricao}</td>
              <td>R$ {Number(p.valor).toFixed(2)}</td>
              <td>{p.estoque}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

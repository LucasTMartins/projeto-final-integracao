import { useEffect, useState } from 'react';
import apiClient from '../services/apiClient';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');

  async function carregar() {
    const { data } = await apiClient.get('/clientes');
    setClientes(data);
  }

  useEffect(() => { carregar(); }, []);

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    try {
      await apiClient.post('/clientes', { nome });
      setNome('');
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao cadastrar');
    }
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Clientes</h2>
      <form onSubmit={cadastrar} style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome do cliente"
          required
          style={{ padding: '0.4rem', flex: 1 }}
        />
        <button type="submit">Cadastrar</button>
      </form>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      <table border="1" cellPadding="6" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Nome</th><th>Criado em</th></tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nome}</td>
              <td>{new Date(c.created_at).toLocaleString('pt-BR')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

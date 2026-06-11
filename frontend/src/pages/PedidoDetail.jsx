import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';

const STATUS_COR = { PENDENTE: '#f0ad4e', APROVADO: '#5cb85c', CANCELADO: '#d9534f' };

export default function PedidoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregar() {
    const { data } = await apiClient.get(`/pedidos/${id}`);
    setPedido(data);
  }

  useEffect(() => { carregar(); }, [id]);

  async function atualizarStatus(status) {
    setMensagem('');
    setErro('');
    try {
      const { data } = await apiClient.patch(`/pedidos/${id}/status`, { status });
      setMensagem(data.mensagem || `Status alterado para ${status}`);
      carregar();
    } catch (err) {
      setErro(err.response?.data?.erro || 'Erro ao atualizar status');
    }
  }

  async function exportar(format) {
    try {
      const { data, headers } = await apiClient.get(`/pedidos/${id}/export?format=${format}`, {
        responseType: format === 'xml' ? 'text' : 'json',
      });
      const blob = new Blob(
        [format === 'xml' ? data : JSON.stringify(data, null, 2)],
        { type: format === 'xml' ? 'application/xml' : 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pedido-${id}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErro('Erro ao exportar');
    }
  }

  if (!pedido) return <p style={{ padding: '1rem' }}>Carregando...</p>;

  const valorTotal = pedido.itens?.reduce((s, i) => s + Number(i.valor_total), 0) || 0;

  return (
    <div style={{ padding: '1rem' }}>
      <button onClick={() => navigate('/pedidos')} style={{ marginBottom: '1rem' }}>← Voltar</button>
      <h2>Pedido #{pedido.id}</h2>

      <table border="1" cellPadding="6" style={{ marginBottom: '1rem', borderCollapse: 'collapse' }}>
        <tbody>
          <tr><td><strong>Cliente</strong></td><td>{pedido.cliente_nome}</td></tr>
          <tr><td><strong>Data</strong></td><td>{new Date(pedido.data).toLocaleString('pt-BR')}</td></tr>
          <tr>
            <td><strong>Status</strong></td>
            <td style={{ background: STATUS_COR[pedido.status], color: '#fff', fontWeight: 'bold' }}>{pedido.status}</td>
          </tr>
          <tr><td><strong>Urgente</strong></td><td>{pedido.urgente ? 'Sim' : 'Não'}</td></tr>
          <tr><td><strong>Valor Total</strong></td><td>R$ {valorTotal.toFixed(2)}</td></tr>
        </tbody>
      </table>

      <h3>Itens</h3>
      <table border="1" cellPadding="6" style={{ marginBottom: '1rem', borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr><th>Produto</th><th>Quantidade</th><th>Valor Total</th></tr>
        </thead>
        <tbody>
          {pedido.itens?.map((item) => (
            <tr key={item.id}>
              <td>{item.produto_descricao}</td>
              <td style={{ textAlign: 'center' }}>{item.quantidade}</td>
              <td>R$ {Number(item.valor_total).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {mensagem && <p style={{ color: 'green' }}>{mensagem}</p>}
      {erro && <p style={{ color: 'red' }}>{erro}</p>}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {pedido.status === 'PENDENTE' && (
          <>
            <button onClick={() => atualizarStatus('APROVADO')} style={{ background: '#5cb85c', color: '#fff', padding: '0.5rem 1rem' }}>
              ✅ Aprovar Pedido
            </button>
            <button onClick={() => atualizarStatus('CANCELADO')} style={{ background: '#d9534f', color: '#fff', padding: '0.5rem 1rem' }}>
              ❌ Cancelar Pedido
            </button>
          </>
        )}
        <button onClick={() => exportar('json')} style={{ padding: '0.5rem 1rem' }}>⬇ Exportar JSON</button>
        <button onClick={() => exportar('xml')} style={{ padding: '0.5rem 1rem' }}>⬇ Exportar XML</button>
      </div>
    </div>
  );
}

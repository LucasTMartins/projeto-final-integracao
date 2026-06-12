import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import apiClient from '../services/apiClient';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PedidoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(null);
  const [confirmar, setConfirmar] = useState(null);

  async function carregar() {
    const { data } = await apiClient.get(`/pedidos/${id}`);
    setPedido(data);
  }

  useEffect(() => { carregar(); }, [id]);

  async function atualizarStatus(status) {
    setLoadingStatus(status);
    try {
      await apiClient.patch(`/pedidos/${id}/status`, { status });
      await carregar();
      toast.success(`Pedido ${status === 'APROVADO' ? 'aprovado' : 'cancelado'}!`);
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao atualizar status');
    } finally {
      setLoadingStatus(null);
      setConfirmar(null);
    }
  }

  async function exportar(format) {
    try {
      const { data } = await apiClient.get(`/pedidos/${id}/export?format=${format}`, {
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
      toast.success(`Exportado como ${format.toUpperCase()}!`);
    } catch {
      toast.error('Erro ao exportar');
    }
  }

  if (!pedido) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
      <span className="spinner spinner-dark" style={{ width: 32, height: 32, borderWidth: 3 }} />
      <p style={{ color: 'var(--color-text-muted)', marginTop: 12 }}>Carregando pedido...</p>
    </div>
  );

  const valorTotal = pedido.itens?.reduce((s, i) => s + Number(i.valor_total), 0) || 0;

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/pedidos')}>← Voltar</button>
          <h1>Pedido #{pedido.id}</h1>
          <StatusBadge status={pedido.status} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => exportar('json')}>⬇ JSON</button>
          <button className="btn btn-ghost btn-sm" onClick={() => exportar('xml')}>⬇ XML</button>
        </div>
      </div>

      <div className="card">
        <p className="card-title">Informações do Pedido</p>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Cliente</span>
            <span className="detail-value">{pedido.cliente_nome}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Data</span>
            <span className="detail-value">{new Date(pedido.data).toLocaleString('pt-BR')}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span className="detail-value"><StatusBadge status={pedido.status} /></span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Urgente</span>
            <span className={`detail-value urgente-tag ${pedido.urgente ? 'urgente-yes' : 'urgente-no'}`}>
              {pedido.urgente ? '🔴 Sim' : '— Não'}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Valor Total</span>
            <span className="detail-value" style={{ fontSize: 18, fontWeight: 700 }}>
              R$ {valorTotal.toFixed(2)}
            </span>
          </div>
        </div>

        {pedido.status === 'PENDENTE' && (
          <div className="detail-actions">
            <button
              className="btn btn-success"
              onClick={() => setConfirmar('APROVADO')}
              disabled={!!loadingStatus}
            >
              {loadingStatus === 'APROVADO' ? <><span className="spinner" /> Aprovando...</> : '✓ Aprovar Pedido'}
            </button>
            <button
              className="btn btn-danger"
              onClick={() => setConfirmar('CANCELADO')}
              disabled={!!loadingStatus}
            >
              {loadingStatus === 'CANCELADO' ? <><span className="spinner" /> Cancelando...</> : '✕ Cancelar Pedido'}
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 24px 0' }}>
          <p className="card-title">Itens do Pedido</p>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Produto</th>
                <th style={{ textAlign: 'center' }}>Quantidade</th>
                <th style={{ textAlign: 'right' }}>Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {pedido.itens?.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.produto_descricao}</strong></td>
                  <td style={{ textAlign: 'center' }}>{item.quantidade}</td>
                  <td style={{ textAlign: 'right' }}>R$ {Number(item.valor_total).toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-text-muted)', fontSize: 12, textTransform: 'uppercase' }}>Total</td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>R$ {valorTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {confirmar && (
        <ConfirmDialog
          title={confirmar === 'APROVADO' ? 'Aprovar Pedido' : 'Cancelar Pedido'}
          message={
            confirmar === 'APROVADO'
              ? `Confirma a aprovação do Pedido #${id}? Isso iniciará o processamento de estoque, faturamento e notificações.`
              : `Confirma o cancelamento do Pedido #${id}?`
          }
          confirmLabel={confirmar === 'APROVADO' ? 'Aprovar' : 'Cancelar Pedido'}
          onConfirm={() => atualizarStatus(confirmar)}
          onCancel={() => setConfirmar(null)}
          loading={!!loadingStatus}
        />
      )}
    </div>
  );
}

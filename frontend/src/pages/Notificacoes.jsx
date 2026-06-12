import { useEffect, useState, useCallback } from 'react';
import apiClient from '../services/apiClient';
import EmptyState from '../components/EmptyState';

function formatDate(d) {
  return new Date(d).toLocaleString('pt-BR');
}

function TipoBadge({ tipo }) {
  const cls = tipo === 'ESTOQUE' ? 'badge-estoque'
    : tipo === 'FATURAMENTO' ? 'badge-faturamento'
    : 'badge-notificacao';
  return <span className={`badge ${cls}`}>{tipo}</span>;
}

export default function Notificacoes() {
  const [notificacoes, setNotificacoes] = useState([]);
  const [notasFiscais, setNotasFiscais] = useState([]);
  const [atualizando, setAtualizando] = useState(false);
  const [ultimaAtt, setUltimaAtt] = useState(null);

  const carregar = useCallback(async () => {
    setAtualizando(true);
    try {
      const [n, nf] = await Promise.all([
        apiClient.get('/notificacoes'),
        apiClient.get('/notas-fiscais'),
      ]);
      setNotificacoes(n.data);
      setNotasFiscais(nf.data);
      setUltimaAtt(new Date());
    } finally {
      setAtualizando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Pipeline de Mensageria</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {ultimaAtt && (
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              Atualizado às {ultimaAtt.toLocaleTimeString('pt-BR')}
            </span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={carregar} disabled={atualizando}>
            {atualizando ? <><span className="spinner spinner-dark" /> Atualizando...</> : '↻ Atualizar'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20, padding: '12px 20px', background: '#fffbeb', border: '1px solid #fde68a' }}>
        <p style={{ margin: 0, fontSize: 13, color: '#92400e' }}>
          <strong>Como funciona:</strong> Ao aprovar um pedido, o backend publica uma mensagem no RabbitMQ (exchange <code>pedidos</code>).
          Três consumers processam em paralelo: <strong>EstoqueConsumer</strong> decrementa o estoque,{' '}
          <strong>FaturamentoConsumer</strong> emite uma nota fiscal, e <strong>NotificacaoConsumer</strong> registra uma notificação.
          Os resultados aparecem abaixo.
        </p>
      </div>

      <div className="notifications-grid">
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p className="card-title" style={{ margin: 0 }}>
              Notificações{' '}
              {notificacoes.length > 0 && (
                <span className="badge badge-notificacao" style={{ marginLeft: 6 }}>{notificacoes.length}</span>
              )}
            </p>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>NotificacaoConsumer</span>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Tipo</th>
                  <th>Mensagem</th>
                  <th>Criado em</th>
                </tr>
              </thead>
              <tbody>
                {notificacoes.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <EmptyState
                        icon="🔔"
                        message="Nenhuma notificação ainda"
                        hint="Aprove um pedido para disparar o pipeline."
                      />
                    </td>
                  </tr>
                ) : notificacoes.map((n) => (
                  <tr key={n.id}>
                    <td style={{ width: 70 }}>#{n.id_pedido}</td>
                    <td><TipoBadge tipo={n.tipo} /></td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{n.mensagem}</td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{formatDate(n.criada_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p className="card-title" style={{ margin: 0 }}>
              Notas Fiscais{' '}
              {notasFiscais.length > 0 && (
                <span className="badge badge-faturamento" style={{ marginLeft: 6 }}>{notasFiscais.length}</span>
              )}
            </p>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>FaturamentoConsumer</span>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th style={{ textAlign: 'right' }}>Valor Total</th>
                  <th>Emitida em</th>
                </tr>
              </thead>
              <tbody>
                {notasFiscais.length === 0 ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState
                        icon="🧾"
                        message="Nenhuma nota fiscal emitida"
                        hint="Aprove um pedido para gerar a nota fiscal."
                      />
                    </td>
                  </tr>
                ) : notasFiscais.map((nf) => (
                  <tr key={nf.id}>
                    <td style={{ width: 70 }}>#{nf.id_pedido}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      R$ {Number(nf.valor_total).toFixed(2)}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{formatDate(nf.emitida_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

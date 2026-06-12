import { useState } from 'react';

const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:4000/graphql';

const QUERIES_PRONTAS = [
  {
    label: 'Listar Pedidos',
    desc: 'Todos os pedidos com itens e valorTotal',
    query: `query {
  pedidos {
    id
    cliente { nome }
    status
    urgente
    valorTotal
    itens {
      produto { descricao }
      quantidade
      valorTotal
    }
  }
}`,
  },
  {
    label: 'Buscar Pedido',
    desc: 'Pedido específico por ID',
    query: `query {
  pedido(id: "1") {
    id
    cliente { nome }
    status
    urgente
    valorTotal
    itens {
      produto { descricao }
      quantidade
      valorTotal
    }
  }
}`,
  },
  {
    label: 'Listar Clientes',
    desc: 'Todos os clientes cadastrados',
    query: `query {
  clientes {
    id
    nome
  }
}`,
  },
  {
    label: 'Listar Produtos',
    desc: 'Todos os produtos com estoque',
    query: `query {
  produtos {
    id
    descricao
    valor
    estoque
  }
}`,
  },
  {
    label: 'Criar Pedido',
    desc: 'Mutation — cria novo pedido',
    query: `mutation {
  criarPedido(input: {
    id_cliente: 1
    urgente: false
    itens: [{ id_produto: 1, quantidade: 2 }]
  }) {
    id
    status
    valorTotal
  }
}`,
  },
  {
    label: 'Atualizar Status',
    desc: 'Mutation — aprova ou cancela pedido',
    query: `mutation {
  atualizarStatusPedido(id: "1", status: "APROVADO") {
    id
    status
  }
}`,
  },
];

export default function GraphQLPage() {
  const [query, setQuery] = useState(QUERIES_PRONTAS[0].query);
  const [resultado, setResultado] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [querySelecionada, setQuerySelecionada] = useState(0);

  async function executar() {
    setErro('');
    setResultado('');
    setCarregando(true);
    try {
      const res = await fetch(GRAPHQL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.errors) {
        setErro(JSON.stringify(json.errors, null, 2));
      } else {
        setResultado(JSON.stringify(json.data, null, 2));
      }
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  function selecionarQuery(i) {
    setQuerySelecionada(i);
    setQuery(QUERIES_PRONTAS[i].query);
    setResultado('');
    setErro('');
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>GraphQL Explorer</h1>
        <a
          href="http://localhost:4000/graphql"
          target="_blank"
          rel="noreferrer"
          className="btn btn-ghost btn-sm"
        >
          Abrir Playground ↗
        </a>
      </div>

      <div className="gql-layout">
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-muted)', marginBottom: 8 }}>
            Queries prontas
          </p>
          <div className="gql-queries-panel">
            {QUERIES_PRONTAS.map((q, i) => (
              <div
                key={i}
                className="gql-query-card"
                style={i === querySelecionada ? { borderColor: 'var(--color-accent)', background: '#fff8ee' } : {}}
                onClick={() => selecionarQuery(i)}
              >
                <strong>{q.label}</strong>
                <span>{q.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="gql-editor-area">
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)' }}>Query / Mutation</span>
              <button className="btn btn-primary btn-sm" onClick={executar} disabled={carregando}>
                {carregando ? <><span className="spinner" /> Executando...</> : '▶ Executar'}
              </button>
            </div>
            <textarea
              className="gql-textarea"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--color-border)', minHeight: 220 }}
            />
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)' }}>Resultado</span>
            </div>
            {!resultado && !erro && !carregando && (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                Execute uma query para ver o resultado
              </div>
            )}
            {carregando && (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <span className="spinner spinner-dark" />
              </div>
            )}
            {erro && (
              <div className="gql-result" style={{ borderRadius: 0, background: '#2d1010', color: '#fca5a5' }}>
                {erro}
              </div>
            )}
            {resultado && (
              <div className="gql-result" style={{ borderRadius: 0 }}>
                {resultado}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

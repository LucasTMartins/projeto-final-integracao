import { useState } from 'react';

const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:4000/graphql';

const QUERY_PADRAO = `query {
  pedidos {
    id
    cliente {
      nome
    }
    status
    urgente
    valorTotal
    itens {
      produto {
        descricao
      }
      quantidade
      valorTotal
    }
  }
}`;

export default function GraphQLPage() {
  const [query, setQuery] = useState(QUERY_PADRAO);
  const [resultado, setResultado] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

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

  return (
    <div style={{ padding: '1rem' }}>
      <h2>GraphQL Explorer</h2>
      <p style={{ color: '#666', fontSize: '0.9rem' }}>
        Playground completo também disponível em{' '}
        <a href="http://localhost:4000/graphql" target="_blank" rel="noreferrer">
          http://localhost:4000/graphql
        </a>
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <label><strong>Query / Mutation</strong></label>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ display: 'block', width: '100%', height: '300px', fontFamily: 'monospace', fontSize: '0.9rem', padding: '0.5rem', marginTop: '0.4rem' }}
          />
          <button onClick={executar} disabled={carregando} style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}>
            {carregando ? 'Executando...' : '▶ Executar'}
          </button>
        </div>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <label><strong>Resultado</strong></label>
          {erro && (
            <pre style={{ background: '#fdd', padding: '0.5rem', whiteSpace: 'pre-wrap', marginTop: '0.4rem' }}>{erro}</pre>
          )}
          {resultado && (
            <pre style={{ background: '#f4f4f4', padding: '0.5rem', whiteSpace: 'pre-wrap', overflow: 'auto', height: '300px', marginTop: '0.4rem' }}>
              {resultado}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

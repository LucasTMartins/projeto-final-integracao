import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import apolloClient from './services/apolloClient';
import Clientes from './pages/Clientes';
import Produtos from './pages/Produtos';
import Pedidos from './pages/Pedidos';
import PedidoDetail from './pages/PedidoDetail';
import GraphQLPage from './pages/GraphQLPage';

const navStyle = {
  display: 'flex',
  gap: '1rem',
  background: '#2c3e50',
  padding: '0.8rem 1rem',
};

const linkStyle = ({ isActive }) => ({
  color: isActive ? '#f39c12' : '#ecf0f1',
  textDecoration: 'none',
  fontWeight: isActive ? 'bold' : 'normal',
});

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <nav style={navStyle}>
          <span style={{ color: '#ecf0f1', fontWeight: 'bold', marginRight: '1rem' }}>Gestão de Pedidos</span>
          <NavLink to="/clientes" style={linkStyle}>Clientes</NavLink>
          <NavLink to="/produtos" style={linkStyle}>Produtos</NavLink>
          <NavLink to="/pedidos" style={linkStyle}>Pedidos</NavLink>
          <NavLink to="/graphql" style={linkStyle}>GraphQL</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Pedidos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<PedidoDetail />} />
          <Route path="/graphql" element={<GraphQLPage />} />
        </Routes>
      </BrowserRouter>
    </ApolloProvider>
  );
}

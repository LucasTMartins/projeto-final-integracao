import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { Toaster } from 'react-hot-toast';
import apolloClient from './services/apolloClient';
import Clientes from './pages/Clientes';
import Produtos from './pages/Produtos';
import Pedidos from './pages/Pedidos';
import PedidoDetail from './pages/PedidoDetail';
import GraphQLPage from './pages/GraphQLPage';
import Notificacoes from './pages/Notificacoes';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <nav className="app-nav">
          <span className="nav-brand">Gestão de Pedidos</span>
          <NavLink to="/clientes" className={({ isActive }) => isActive ? 'active' : ''}>Clientes</NavLink>
          <NavLink to="/produtos" className={({ isActive }) => isActive ? 'active' : ''}>Produtos</NavLink>
          <NavLink to="/pedidos" className={({ isActive }) => isActive ? 'active' : ''}>Pedidos</NavLink>
          <NavLink to="/notificacoes" className={({ isActive }) => isActive ? 'active' : ''}>Mensageria</NavLink>
          <NavLink to="/graphql" className={({ isActive }) => isActive ? 'active' : ''}>GraphQL</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Pedidos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<PedidoDetail />} />
          <Route path="/notificacoes" element={<Notificacoes />} />
          <Route path="/graphql" element={<GraphQLPage />} />
        </Routes>
        <Toaster position="bottom-right" toastOptions={{ duration: 3000 }} />
      </BrowserRouter>
    </ApolloProvider>
  );
}

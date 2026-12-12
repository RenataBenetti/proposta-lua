import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PainelPage from "@/pages/Painel";
import AppLayout from "@/components/AppLayout";
import AuthPage from "./pages/Auth";
import NovaSenhaPage from "./pages/NovaSenha";
import OrcamentosPage from "./pages/Orcamentos";
import ClientesPage from "./pages/Clientes";
import ProdutosPage from "./pages/Produtos";
import ConfiguracoesPage from "./pages/Configuracoes";
import NovoOrcamentoPage from "./pages/NovoOrcamento";
import PropostaPage from "./pages/Proposta";
import RelatoriosPage from "./pages/Relatorios";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/nova-senha" element={<NovaSenhaPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout><OrcamentosPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/painel"
        element={
          <ProtectedRoute>
            <AppLayout><PainelPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/relatorios"
        element={
          <ProtectedRoute>
            <AppLayout><RelatoriosPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/clientes"
        element={
          <ProtectedRoute>
            <AppLayout><ClientesPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/produtos"
        element={
          <ProtectedRoute>
            <AppLayout><ProdutosPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/configuracoes"
        element={
          <ProtectedRoute>
            <AppLayout><ConfiguracoesPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orcamentos/novo"
        element={
          <ProtectedRoute>
            <AppLayout><NovoOrcamentoPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orcamentos/:id/editar"
        element={
          <ProtectedRoute>
            <AppLayout><NovoOrcamentoPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orcamentos/:id/proposta"
        element={
          <ProtectedRoute>
            <PropostaPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

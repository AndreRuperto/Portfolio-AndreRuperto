import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
// Os estudos de caso só baixam para quem abre um deles.
const EstudoDeCaso = lazy(() => import("./pages/EstudoDeCaso"));
// A página de serviços (freela) também só baixa para quem a abre.
const Servicos = lazy(() => import("./pages/Servicos"));
// O admin (formulários, arrastar e soltar) só baixa para quem abre /admin.
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminProjects = lazy(() => import("./pages/AdminProjects"));
const AdminVisitas = lazy(() => import("./pages/AdminVisitas"));
const EmailPreview = lazy(() => import("./pages/EmailPreview"));
import ProtectedRoute from "./components/ProtectedRoute";
import RegistroDeVisitas from "./components/RegistroDeVisitas";

// Toaster, Sonner e TooltipProvider saíram daqui em 12/2026: nenhuma página chamava toast() nem usava tooltip, e
// os três vinham no JS inicial da home.
const App = () => (
  <>
    <a href="#conteudo" className="skip-link">
      Pular para o conteúdo
    </a>
    <BrowserRouter>
      <RegistroDeVisitas />
      <Suspense fallback={<p className="p-8 text-muted-foreground">Carregando…</p>}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/servicos" element={<Servicos />} />
        <Route path="/estudo-de-caso/:slug" element={<EstudoDeCaso />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/projects" element={<ProtectedRoute><AdminProjects /></ProtectedRoute>} />
        <Route path="/admin/visitas" element={<ProtectedRoute><AdminVisitas /></ProtectedRoute>} />
        <Route path="/admin/email-preview" element={<ProtectedRoute><EmailPreview /></ProtectedRoute>} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  </>
);

export default App;

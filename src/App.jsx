import { useState, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { SubProvider } from "./contexts/SubContext";
import { NotifProvider } from "./contexts/NotifContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import { ProtectedRoute, AdminRoute } from "./components/ProtectedRoute";
import { PageLoader } from "./components/Skeleton";
import { ScrollProgress, FloatingChat } from "./hooks/useReveal";

// Pages (lazy-loaded)
const Home = lazy(() => import("./pages/Home"));
const Formations = lazy(() => import("./pages/Formations"));
const CoursDetail = lazy(() => import("./pages/CoursDetail"));
const Boutique = lazy(() => import("./pages/Boutique"));
const Panier = lazy(() => import("./pages/Panier"));
const ChatPage = lazy(() => import("./pages/Chat"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Admin = lazy(() => import("./pages/Admin"));
const Services = lazy(() => import("./pages/Services"));
const Abonnement = lazy(() => import("./pages/Abonnement"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Profil = lazy(() => import("./pages/Profil"));
const Parrainage = lazy(() => import("./pages/Parrainage"));
const Monetisation = lazy(() => import("./pages/Monetisation"));

const AppContent = () => {
  const [authOpen, setAuthOpen] = useState(false);
  const openAuth = () => setAuthOpen(true);

  return (
    <>
      <ScrollProgress />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background:"#1c1135", color:"#fff", border:"1px solid rgba(123,47,190,0.3)", borderRadius:"10px", fontFamily:"DM Sans, sans-serif", fontSize:"0.9rem" },
          success: { iconTheme: { primary:"#7B2FBE", secondary:"#fff" } },
          error: { iconTheme: { primary:"#CC1111", secondary:"#fff" } },
          duration: 4000,
        }}
      />
      <Navbar onAuthOpen={openAuth} />
      <main style={{ minHeight:"70vh" }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home onAuthOpen={openAuth} />} />
            <Route path="/formations" element={<Formations onAuthOpen={openAuth} />} />
            <Route path="/formations/:id" element={<CoursDetail onAuthOpen={openAuth} />} />
            <Route path="/boutique" element={<Boutique />} />
            <Route path="/panier" element={<Panier onAuthOpen={openAuth} />} />
            <Route path="/services" element={<Services onAuthOpen={openAuth} />} />
            <Route path="/abonnement" element={<Abonnement onAuthOpen={openAuth} />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* Protected */}
            <Route path="/chat" element={<ProtectedRoute><ChatPage onAuthOpen={openAuth} /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
            <Route path="/parrainage" element={<ProtectedRoute><Parrainage /></ProtectedRoute>} />
            <Route path="/monetisation" element={<Monetisation />} />

            {/* Admin */}
            <Route path="/admin/*" element={<AdminRoute><Admin /></AdminRoute>} />

            {/* 404 */}
            <Route path="*" element={
              <div style={{ textAlign:"center", padding:"120px 24px", minHeight:"60vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                <div style={{ fontSize:"6rem", marginBottom:"16px" }}>🦅</div>
                <h1 style={{ fontSize:"5rem", color:"var(--violet-light)", fontFamily:"Syne, sans-serif", marginBottom:"8px" }}>404</h1>
                <p style={{ color:"var(--text-secondary)", marginBottom:"28px", fontSize:"1.05rem" }}>Cette page n'existe pas (encore).</p>
                <a href="/" className="btn btn-primary btn-lg">← Retour à l'accueil</a>
              </div>
            } />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      <FloatingChat onAuthOpen={openAuth} />
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SubProvider>
        <NotifProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </NotifProvider>
      </SubProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;

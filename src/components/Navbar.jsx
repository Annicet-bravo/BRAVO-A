import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, ShoppingCart, User, LogOut, Settings, BookOpen, ChevronDown, Gift } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import NotificationBell from "./NotificationBell";
import BravoLogo from "./Logo";
import toast from "react-hot-toast";

const Navbar = ({ onAuthOpen }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { user, userData, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dropRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success("À bientôt !");
    navigate("/");
  };

  const isActive = (p) => location.pathname === p || location.pathname.startsWith(p + "/");

  const navStyle = (path) => ({
    padding:"8px 14px", borderRadius:"8px", textDecoration:"none",
    fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.88rem",
    color: isActive(path) ? "var(--violet-light)" : "var(--text-secondary)",
    background: isActive(path) ? "rgba(123,47,190,0.1)" : "transparent",
    transition:"all 0.2s",
    display:"inline-flex", alignItems:"center", gap:"5px",
  });

  return (
    <nav style={{ position:"sticky", top:0, zIndex:100, background:"rgba(13,7,24,0.94)", backdropFilter:"blur(20px)", borderBottom:"1px solid var(--border)" }}>
      <div className="container" style={{ display:"flex", alignItems:"center", height:"68px", gap:"8px" }}>
        {/* Logo */}
        <Link to="/" style={{ flexShrink:0 }}>
          <BravoLogo size={88} />
        </Link>

        {/* Desktop links */}
        <div style={{ display:"flex", alignItems:"center", gap:"2px", marginLeft:"16px", flex:1 }} className="desk-nav">
          <Link to="/" style={navStyle("/")}>Accueil</Link>
          <Link to="/formations" style={navStyle("/formations")}>Formations</Link>
          <Link to="/abonnement" style={navStyle("/abonnement")}>Abonnements</Link>
          <Link to="/boutique" style={navStyle("/boutique")}>Boutique</Link>
          {/* Services dropdown */}
          <div style={{ position:"relative" }} onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
            <span style={{ ...navStyle("/services"), cursor:"pointer" }}>
              Services <ChevronDown size={13}/>
            </span>
            {servicesOpen && (
              <div style={{ position:"absolute", top:"100%", left:0, background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", minWidth:"200px", overflow:"hidden", zIndex:200, paddingTop:"4px" }}>
                {[["Dépannage & Réparation","/services"],["Monétisation & Revenus","/monetisation"],["À propos","/a-propos"],["Contact","/contact"]].map(([l,h]) => (
                  <Link key={h} to={h} style={{ display:"block", padding:"11px 16px", color:"var(--text-secondary)", textDecoration:"none", fontSize:"0.875rem", fontWeight:500, borderBottom:"1px solid rgba(255,255,255,0.04)" }}>{l}</Link>
                ))}
              </div>
            )}
          </div>
          <Link to="/chat" style={navStyle("/chat")}>Chat</Link>
          {isAdmin && <Link to="/admin" style={{ ...navStyle("/admin"), color: isActive("/admin") ? "#f59e0b" : "var(--text-secondary)" }}>Admin ⚙️</Link>}
        </div>

        {/* Right actions */}
        <div style={{ display:"flex", alignItems:"center", gap:"8px", marginLeft:"auto" }}>
          {/* Cart */}
          <Link to="/panier" style={{ position:"relative", display:"flex", alignItems:"center", padding:"8px", borderRadius:"8px", background:"rgba(255,255,255,0.05)", color:"var(--text-secondary)", textDecoration:"none" }}>
            <ShoppingCart size={19}/>
            {count > 0 && <span style={{ position:"absolute", top:"-4px", right:"-4px", background:"var(--red)", color:"white", borderRadius:"50%", width:"17px", height:"17px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.68rem", fontWeight:700 }}>{count}</span>}
          </Link>

          {/* Notifications */}
          {user && <NotificationBell />}

          {/* Auth */}
          {user ? (
            <div ref={dropRef} style={{ position:"relative" }}>
              <button onClick={() => setDropdownOpen(!dropdownOpen)} style={{ display:"flex", alignItems:"center", gap:"8px", padding:"7px 13px", background:"rgba(123,47,190,0.15)", border:"1px solid var(--border)", borderRadius:"8px", color:"white", cursor:"pointer", fontFamily:"DM Sans, sans-serif", fontSize:"0.85rem" }}>
                <div style={{ width:"24px", height:"24px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet), var(--red))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.75rem", fontWeight:700 }}>
                  {(userData?.nom || user.displayName || "U")[0].toUpperCase()}
                </div>
                <span style={{ maxWidth:"90px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                  {userData?.nom || user.displayName || "Profil"}
                </span>
                <ChevronDown size={13} style={{ color:"var(--text-muted)" }}/>
              </button>
              {dropdownOpen && (
                <div style={{ position:"absolute", right:0, top:"calc(100% + 8px)", background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", minWidth:"190px", overflow:"hidden", zIndex:200, boxShadow:"0 16px 48px rgba(0,0,0,0.5)" }}>
                  <div style={{ padding:"12px 16px", borderBottom:"1px solid var(--border)" }}>
                    <p style={{ fontWeight:600, fontSize:"0.875rem" }}>{userData?.nom || user.displayName}</p>
                    <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", marginTop:"2px" }}>{user.email}</p>
                  </div>
                  {[
                    ["/dashboard", <BookOpen size={14}/>, "Mon espace"],
                    ["/profil", <User size={14}/>, "Mon profil"],
                    ["/parrainage", <Gift size={14}/>, "Parrainage 🎁"],
                    ...(isAdmin ? [["/admin", <Settings size={14}/>, "Administration"]] : []),
                  ].map(([to,ic,l]) => (
                    <Link key={to} to={to} onClick={() => setDropdownOpen(false)} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"11px 16px", color:"var(--text-secondary)", textDecoration:"none", fontSize:"0.875rem", borderBottom:"1px solid rgba(255,255,255,0.03)" }}>
                      <span style={{ color:"var(--violet-light)" }}>{ic}</span> {l}
                    </Link>
                  ))}
                  <button onClick={handleLogout} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"11px 16px", color:"#ff6b6b", background:"none", border:"none", cursor:"pointer", width:"100%", fontSize:"0.875rem" }}>
                    <LogOut size={14}/> Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onAuthOpen} className="btn btn-primary btn-sm">Connexion</button>
          )}

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="mob-btn" style={{ background:"none", border:"none", color:"white", cursor:"pointer", display:"none", padding:"6px" }}>
            {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{ borderTop:"1px solid var(--border)", padding:"16px", background:"rgba(13,7,24,0.98)", display:"flex", flexDirection:"column", gap:"2px" }}>
          {[["Accueil","/"],["Formations","/formations"],["Abonnements","/abonnement"],["Boutique","/boutique"],["Services","/services"],["Monétisation","/monetisation"],["Chat","/chat"],["À propos","/a-propos"],["Contact","/contact"]].map(([l,h]) => (
            <Link key={h} to={h} style={{ padding:"12px 16px", borderRadius:"8px", textDecoration:"none", color: isActive(h) ? "var(--violet-light)" : "var(--text-secondary)", background: isActive(h) ? "rgba(123,47,190,0.1)" : "transparent", fontWeight:600 }}>
              {l}
            </Link>
          ))}
          {isAdmin && <Link to="/admin" style={{ padding:"12px 16px", borderRadius:"8px", textDecoration:"none", color:"#f59e0b", fontWeight:600 }}>Administration ⚙️</Link>}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) { .desk-nav { display: none !important; } .mob-btn { display: flex !important; } }
      `}</style>
    </nav>
  );
};

export default Navbar;

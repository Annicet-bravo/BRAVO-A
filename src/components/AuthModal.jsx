import { useState } from "react";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import BravoLogo from "./Logo";

const AuthModal = ({ onClose }) => {
  const [mode, setMode] = useState("login"); // login | register
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nom:"", email:"", password:"" });
  const { login, register } = useAuth();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        toast.success("Bienvenue sur BRAVO' !");
      } else {
        await register(form.email, form.password, form.nom);
        toast.success("Compte créé avec succès !");
      }
      onClose();
    } catch (err) {
      const messages = {
        "auth/user-not-found": "Aucun compte avec cet email",
        "auth/wrong-password": "Mot de passe incorrect",
        "auth/email-already-in-use": "Cet email est déjà utilisé",
        "auth/weak-password": "Mot de passe trop faible (min. 6 caractères)",
        "auth/invalid-email": "Email invalide",
      };
      toast.error(messages[err.code] || "Une erreur s'est produite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"28px" }}>
          <BravoLogo size={80} />
          <button onClick={onClose} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer" }}>
            <X size={20} />
          </button>
        </div>

        <h2 style={{ fontSize:"1.4rem", marginBottom:"6px" }}>
          {mode === "login" ? "Connexion" : "Créer un compte"}
        </h2>
        <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginBottom:"28px" }}>
          {mode === "login"
            ? "Accède à tes formations et commandes"
            : "Rejoins la communauté BRAVO'"}
        </p>

        {/* Tab toggle */}
        <div style={{ display:"flex", background:"rgba(255,255,255,0.04)", borderRadius:"10px", padding:"4px", marginBottom:"28px" }}>
          {["login","register"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex:1, padding:"10px", border:"none", borderRadius:"8px", cursor:"pointer",
              fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.9rem", transition:"all 0.2s",
              background: mode === m ? "var(--violet)" : "transparent",
              color: mode === m ? "white" : "var(--text-muted)",
            }}>
              {m === "login" ? "Connexion" : "Inscription"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:"18px" }}>
          {mode === "register" && (
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <div style={{ position:"relative" }}>
                <User size={16} style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)" }} />
                <input name="nom" className="form-input" style={{ paddingLeft:"40px" }} placeholder="Jean Dupont" value={form.nom} onChange={handle} required />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <div style={{ position:"relative" }}>
              <Mail size={16} style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)" }} />
              <input type="email" name="email" className="form-input" style={{ paddingLeft:"40px" }} placeholder="exemple@email.com" value={form.email} onChange={handle} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div style={{ position:"relative" }}>
              <Lock size={16} style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)" }} />
              <input type={showPwd ? "text" : "password"} name="password" className="form-input" style={{ paddingLeft:"40px", paddingRight:"44px" }} placeholder="••••••••" value={form.password} onChange={handle} required minLength={6} />
              <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position:"absolute", right:"14px", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer" }}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent:"center", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Chargement..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
          </button>
        </form>

        <p style={{ textAlign:"center", marginTop:"20px", fontSize:"0.85rem", color:"var(--text-muted)" }}>
          En continuant, tu acceptes nos{" "}
          <span style={{ color:"var(--violet-light)", cursor:"pointer" }}>Conditions d'utilisation</span>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;

import { useState } from "react";
import { sendPasswordResetEmail, updateProfile, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { User, Mail, Lock, Save, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { isValidEmail, firebaseError } from "../utils/helpers";

// Password reset modal (standalone component)
export const PasswordResetModal = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) return toast.error("Email invalide");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email, {
        url: window.location.origin + "/connexion",
      });
      setSent(true);
      toast.success("Email de réinitialisation envoyé !");
    } catch (err) {
      toast.error(firebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth:"420px" }}>
        <h3 style={{ marginBottom:"8px" }}>Mot de passe oublié ?</h3>
        <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginBottom:"28px" }}>
          Entrez votre email — on vous envoie un lien de réinitialisation.
        </p>
        {sent ? (
          <div style={{ textAlign:"center", padding:"24px 0" }}>
            <div style={{ fontSize:"3rem", marginBottom:"16px" }}>📧</div>
            <p style={{ color:"var(--text-secondary)", marginBottom:"20px" }}>
              Lien envoyé à <strong style={{ color:"white" }}>{email}</strong>
            </p>
            <button onClick={onClose} className="btn btn-primary" style={{ width:"100%", justifyContent:"center" }}>Fermer</button>
          </div>
        ) : (
          <form onSubmit={send} style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre@email.com" required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent:"center" }}>
              {loading ? "Envoi..." : "Envoyer le lien"}
            </button>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ justifyContent:"center" }}>Annuler</button>
          </form>
        )}
      </div>
    </div>
  );
};

// Profile settings page
const Profil = () => {
  const { user, userData } = useAuth();
  const [nom, setNom] = useState(user?.displayName || userData?.nom || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [showResetPwd, setShowResetPwd] = useState(false);

  if (!user) return <Navigate to="/" replace />;

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(user, { displayName: nom });
      await updateDoc(doc(db, "users", user.uid), { nom });
      toast.success("Profil mis à jour !");
    } catch (err) {
      toast.error(firebaseError(err.code));
    } finally {
      setSavingProfile(false);
    }
  };

  const sendReset = async () => {
    try {
      await sendPasswordResetEmail(auth, user.email);
      toast.success("Email de réinitialisation envoyé à " + user.email);
    } catch (err) {
      toast.error(firebaseError(err.code));
    }
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth:"680px" }}>
        <h1 style={{ marginBottom:"8px" }}>Mon profil</h1>
        <p style={{ color:"var(--text-secondary)", marginBottom:"40px" }}>Gérez vos informations personnelles et la sécurité de votre compte.</p>

        {/* Avatar */}
        <div style={{ display:"flex", alignItems:"center", gap:"20px", marginBottom:"40px", padding:"24px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
          <div style={{ width:"72px", height:"72px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet), var(--red))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.8rem", flexShrink:0 }}>
            {(nom || user.displayName || "U")[0].toUpperCase()}
          </div>
          <div>
            <h3>{nom || user.displayName || "Utilisateur"}</h3>
            <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem" }}>{user.email}</p>
            <span className="badge badge-violet" style={{ marginTop:"6px" }}>
              {userData?.role === "admin" ? "Administrateur" : "Membre actif"}
            </span>
          </div>
        </div>

        {/* Profile form */}
        <form onSubmit={saveProfile} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", marginBottom:"24px" }}>
          <h3 style={{ marginBottom:"24px", display:"flex", alignItems:"center", gap:"10px" }}>
            <User size={18} style={{ color:"var(--violet-light)" }} /> Informations personnelles
          </h3>
          <div style={{ display:"flex", flexDirection:"column", gap:"18px" }}>
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <input className="form-input" value={nom} onChange={e => setNom(e.target.value)} placeholder="Votre nom" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={user.email} readOnly style={{ opacity:0.6 }} />
              <span style={{ fontSize:"0.75rem", color:"var(--text-muted)" }}>L'email ne peut pas être modifié ici pour des raisons de sécurité.</span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingProfile} style={{ width:"fit-content", gap:"8px" }}>
              <Save size={16}/> {savingProfile ? "Sauvegarde..." : "Enregistrer"}
            </button>
          </div>
        </form>

        {/* Security */}
        <div style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", marginBottom:"24px" }}>
          <h3 style={{ marginBottom:"24px", display:"flex", alignItems:"center", gap:"10px" }}>
            <Lock size={18} style={{ color:"var(--violet-light)" }} /> Sécurité
          </h3>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"16px" }}>
            <div>
              <h4 style={{ fontSize:"0.95rem", marginBottom:"4px" }}>Mot de passe</h4>
              <p style={{ color:"var(--text-secondary)", fontSize:"0.85rem" }}>Modifiez votre mot de passe par email.</p>
            </div>
            <button onClick={sendReset} className="btn btn-outline btn-sm">
              📧 Envoyer lien de réinitialisation
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div style={{ background:"rgba(204,17,17,0.05)", border:"1px solid rgba(204,17,17,0.2)", borderRadius:"var(--radius)", padding:"28px" }}>
          <h3 style={{ marginBottom:"8px", display:"flex", alignItems:"center", gap:"10px", color:"#ff6b6b" }}>
            <AlertCircle size={18}/> Zone dangereuse
          </h3>
          <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", marginBottom:"20px" }}>
            La suppression de compte est irréversible. Toutes vos données seront effacées.
          </p>
          <button className="btn btn-sm" style={{ background:"rgba(204,17,17,0.12)", border:"1px solid rgba(204,17,17,0.3)", color:"#ff6b6b" }} disabled>
            Supprimer mon compte (contacter le support)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profil;

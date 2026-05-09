import { useState, useEffect } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { BookOpen, ShoppingBag, User, Settings, CheckCircle, Clock } from "lucide-react";
import { Navigate } from "react-router-dom";

const STATUS_LABELS = { pending:"En attente", paid:"Payé", delivered:"Livré" };
const STATUS_COLORS = { pending:"badge-yellow", paid:"badge-green", delivered:"badge-violet" };

const Dashboard = () => {
  const { user, userData } = useAuth();
  const [tab, setTab] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  if (!user) return <Navigate to="/" replace />;

  useEffect(() => {
    const load = async () => {
      try {
        const [ordSnap, enrSnap] = await Promise.all([
          getDocs(query(collection(db, "orders"), where("userId","==",user.uid), orderBy("createdAt","desc"))),
          getDocs(query(collection(db, "enrollments"), where("userId","==",user.uid))),
        ]);
        setOrders(ordSnap.docs.map(d => ({ id:d.id, ...d.data() })));
        setEnrollments(enrSnap.docs.map(d => ({ id:d.id, ...d.data() })));
      } catch {
        setOrders(DEMO_ORDERS);
        setEnrollments(DEMO_ENROLLMENTS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const tabs = [
    { id:"overview", icon:<User size={16}/>, label:"Vue d'ensemble" },
    { id:"courses", icon:<BookOpen size={16}/>, label:"Mes formations" },
    { id:"orders", icon:<ShoppingBag size={16}/>, label:"Mes commandes" },
    { id:"referral", icon:<span>🎁</span>, label:"Parrainage" },
    { id:"settings", icon:<Settings size={16}/>, label:"Paramètres" },
  ];

  const fmt = (n) => n?.toLocaleString("fr-CI") + " FCFA";
  const fmtDate = (ts) => ts?.seconds ? new Date(ts.seconds*1000).toLocaleDateString("fr-CI") : "—";

  return (
    <div className="section">
      <div className="container">
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:"20px", marginBottom:"40px", flexWrap:"wrap" }}>
          <div style={{ width:"64px", height:"64px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet), var(--red))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem", flexShrink:0 }}>
            {(userData?.nom || user.displayName || "U")[0].toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize:"1.6rem" }}>Bonjour, {userData?.nom || user.displayName || "Utilisateur"} 👋</h1>
            <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem" }}>{user.email}</p>
          </div>
          <span className="badge badge-violet" style={{ marginLeft:"auto" }}>
            {userData?.role === "admin" ? "Administrateur" : "Membre"}
          </span>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:"32px", alignItems:"start" }}>
          {/* Sidebar tabs */}
          <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", overflow:"hidden" }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                display:"flex", alignItems:"center", gap:"10px", padding:"14px 18px",
                width:"100%", background:"transparent", border:"none", cursor:"pointer",
                borderLeft:`3px solid ${tab===t.id ? "var(--violet)" : "transparent"}`,
                background: tab===t.id ? "rgba(123,47,190,0.08)" : "transparent",
                color: tab===t.id ? "var(--violet-light)" : "var(--text-secondary)",
                fontFamily:"DM Sans, sans-serif", fontSize:"0.9rem", fontWeight:600, textAlign:"left",
              }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div>
            {/* Overview */}
            {tab === "overview" && (
              <div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:"16px", marginBottom:"32px" }}>
                  {[
                    { label:"Formations suivies", value:enrollments.length, icon:"📚", color:"var(--violet)" },
                    { label:"Commandes", value:orders.length, icon:"🛍️", color:"var(--red)" },
                    { label:"Statut", value:"Actif", icon:"✅", color:"#4ade80" },
                  ].map(s => (
                    <div key={s.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"20px" }}>
                      <div style={{ fontSize:"1.8rem", marginBottom:"8px" }}>{s.icon}</div>
                      <div style={{ fontSize:"1.6rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:s.color }}>{s.value}</div>
                      <div style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Recent orders */}
                <div className="card">
                  <h3 style={{ marginBottom:"20px" }}>Dernières commandes</h3>
                  {orders.slice(0,3).map(o => (
                    <div key={o.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 0", borderBottom:"1px solid var(--border)" }}>
                      <div>
                        <p style={{ fontWeight:600, fontSize:"0.9rem" }}>{o.orderId || o.id}</p>
                        <p style={{ color:"var(--text-muted)", fontSize:"0.8rem" }}>{fmtDate(o.createdAt)}</p>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <p style={{ fontWeight:700, color:"var(--violet-light)" }}>{fmt(o.total)}</p>
                        <span className={`badge ${STATUS_COLORS[o.status] || "badge-violet"}`}>{STATUS_LABELS[o.status] || o.status}</span>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p style={{ color:"var(--text-muted)", textAlign:"center", padding:"20px" }}>Aucune commande</p>}
                </div>
              </div>
            )}

            {/* Courses */}
            {tab === "courses" && (
              <div>
                <h2 style={{ marginBottom:"24px" }}>Mes formations</h2>
                {enrollments.length === 0 ? (
                  <div style={{ textAlign:"center", padding:"60px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
                    <BookOpen size={40} style={{ color:"var(--text-muted)", marginBottom:"16px" }} />
                    <p style={{ color:"var(--text-muted)" }}>Vous n'êtes inscrit à aucune formation.</p>
                  </div>
                ) : (
                  <div className="grid-3">
                    {enrollments.map(e => (
                      <div key={e.id} className="card">
                        <div style={{ fontSize:"2.5rem", marginBottom:"12px" }}>{e.courseImg || "📚"}</div>
                        <h3 style={{ fontSize:"0.95rem", marginBottom:"8px" }}>{e.courseTitle}</h3>
                        <div style={{ background:"rgba(123,47,190,0.1)", borderRadius:"50px", height:"6px", marginBottom:"8px" }}>
                          <div style={{ background:"var(--violet)", height:"100%", borderRadius:"50px", width:`${e.progress || 0}%` }} />
                        </div>
                        <p style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>{e.progress || 0}% complété</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders */}
            {tab === "orders" && (
              <div>
                <h2 style={{ marginBottom:"24px" }}>Mes commandes</h2>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Référence</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o.id}>
                          <td style={{ fontWeight:600, color:"white" }}>{o.orderId || o.id.slice(0,8)}</td>
                          <td>{fmtDate(o.createdAt)}</td>
                          <td style={{ color:"var(--violet-light)", fontWeight:600 }}>{fmt(o.total)}</td>
                          <td><span className={`badge ${STATUS_COLORS[o.status] || "badge-violet"}`}>{STATUS_LABELS[o.status] || o.status}</span></td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr><td colSpan={4} style={{ textAlign:"center", padding:"40px", color:"var(--text-muted)" }}>Aucune commande</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Referral shortcut */}
            {tab === "referral" && (
              <div style={{ textAlign:"center", padding:"40px" }}>
                <div style={{ fontSize:"4rem", marginBottom:"20px" }}>🎁</div>
                <h2 style={{ marginBottom:"12px" }}>Programme de parrainage</h2>
                <p style={{ color:"var(--text-secondary)", marginBottom:"28px" }}>
                  Invite tes amis et gagne 500 FCFA pour chaque parrainage actif.
                </p>
                <a href="/parrainage" className="btn btn-primary btn-lg">
                  Voir mon programme de parrainage →
                </a>
              </div>
            )}

            {/* Settings */}
            {tab === "settings" && (
              <div className="card">
                <h2 style={{ marginBottom:"28px" }}>Informations du compte</h2>
                <div style={{ display:"flex", flexDirection:"column", gap:"20px" }}>
                  <div className="form-group">
                    <label className="form-label">Nom complet</label>
                    <input className="form-input" defaultValue={userData?.nom || user.displayName || ""} readOnly />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" defaultValue={user.email} readOnly />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Rôle</label>
                    <input className="form-input" defaultValue={userData?.role === "admin" ? "Administrateur" : "Utilisateur"} readOnly />
                  </div>
                  <button className="btn btn-outline" style={{ width:"fit-content" }} disabled>
                    Modifier (bientôt disponible)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const DEMO_ORDERS = [
  { id:"ord1", orderId:"ORD-001", total:185000, status:"paid", createdAt:{ seconds: Date.now()/1000 - 86400 } },
  { id:"ord2", orderId:"ORD-002", total:8500, status:"delivered", createdAt:{ seconds: Date.now()/1000 - 172800 } },
];
const DEMO_ENROLLMENTS = [
  { id:"e1", courseTitle:"Maintenance PC", courseImg:"🖥️", progress:65 },
  { id:"e2", courseTitle:"Word & Excel Pro", courseImg:"📊", progress:30 },
];

export default Dashboard;

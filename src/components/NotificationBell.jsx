import { useState, useRef, useEffect } from "react";
import { Bell, Check, CheckCheck, ExternalLink } from "lucide-react";
import { useNotif } from "../contexts/NotifContext";
import { useAuth } from "../contexts/AuthContext";
import { fmtRelative } from "../utils/helpers";
import { Link } from "react-router-dom";

const TYPE_ICONS = {
  info: "ℹ️",
  success: "✅",
  warning: "⚠️",
  order: "🛍️",
  course: "📚",
  message: "💬",
};

const NotificationBell = () => {
  const { user } = useAuth();
  const { notifs, unread, markRead, markAllRead } = useNotif();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) return null;

  // Demo notifications if none
  const displayed = notifs.length > 0 ? notifs : DEMO_NOTIFS;

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          position:"relative", display:"flex", alignItems:"center",
          padding:"8px", borderRadius:"8px",
          background: open ? "rgba(123,47,190,0.15)" : "rgba(255,255,255,0.05)",
          border:`1px solid ${open ? "var(--violet)" : "transparent"}`,
          color:"var(--text-secondary)", cursor:"pointer", transition:"all 0.2s",
        }}
      >
        <Bell size={19} />
        {(unread > 0 || DEMO_NOTIFS.filter(n=>!n.read).length > 0) && (
          <span style={{
            position:"absolute", top:"-4px", right:"-4px",
            background:"var(--red)", color:"white",
            borderRadius:"50%", minWidth:"18px", height:"18px",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"0.68rem", fontWeight:700, padding:"0 3px",
          }}>
            {unread || DEMO_NOTIFS.filter(n=>!n.read).length}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position:"absolute", right:0, top:"calc(100% + 10px)",
          width:"340px", background:"var(--bg-card2)",
          border:"1px solid var(--border)", borderRadius:"var(--radius)",
          zIndex:300, overflow:"hidden",
          boxShadow:"0 20px 60px rgba(0,0,0,0.5)",
        }}>
          {/* Header */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 18px", borderBottom:"1px solid var(--border)" }}>
            <h4 style={{ fontSize:"0.95rem" }}>Notifications</h4>
            <button onClick={markAllRead} style={{ display:"flex", alignItems:"center", gap:"5px", background:"none", border:"none", color:"var(--violet-light)", cursor:"pointer", fontSize:"0.8rem", fontWeight:600 }}>
              <CheckCheck size={14} /> Tout lire
            </button>
          </div>

          {/* List */}
          <div style={{ maxHeight:"380px", overflowY:"auto" }}>
            {displayed.length === 0 ? (
              <div style={{ padding:"40px", textAlign:"center", color:"var(--text-muted)", fontSize:"0.9rem" }}>
                Aucune notification
              </div>
            ) : displayed.map(n => (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                style={{
                  display:"flex", gap:"12px", padding:"14px 18px",
                  borderBottom:"1px solid rgba(255,255,255,0.04)",
                  background: !n.read ? "rgba(123,47,190,0.06)" : "transparent",
                  cursor:"pointer", transition:"background 0.15s",
                  alignItems:"flex-start",
                }}
              >
                <span style={{ fontSize:"1.2rem", flexShrink:0, marginTop:"2px" }}>
                  {TYPE_ICONS[n.type] || "🔔"}
                </span>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontWeight: n.read ? 400 : 600, fontSize:"0.875rem", marginBottom:"3px", color:"white" }}>
                    {n.title}
                  </p>
                  <p style={{ fontSize:"0.8rem", color:"var(--text-secondary)", lineHeight:"1.4" }}>
                    {n.message}
                  </p>
                  <p style={{ fontSize:"0.72rem", color:"var(--text-muted)", marginTop:"4px" }}>
                    {fmtRelative(n.createdAt)}
                  </p>
                </div>
                {!n.read && (
                  <span style={{ width:"7px", height:"7px", borderRadius:"50%", background:"var(--violet-light)", flexShrink:0, marginTop:"6px" }} />
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"6px", padding:"12px", borderTop:"1px solid var(--border)", color:"var(--violet-light)", textDecoration:"none", fontSize:"0.85rem", fontWeight:600 }}
          >
            Voir tout <ExternalLink size={13} />
          </Link>
        </div>
      )}
    </div>
  );
};

const DEMO_NOTIFS = [
  { id:"n1", type:"course", title:"Nouveau cours disponible", message:"\"Sécurité Web\" a été ajouté aux formations.", read:false, createdAt:{ seconds: Date.now()/1000 - 1800 } },
  { id:"n2", type:"order", title:"Commande confirmée", message:"Votre commande ORD-001 a été acceptée.", read:false, createdAt:{ seconds: Date.now()/1000 - 7200 } },
  { id:"n3", type:"success", title:"Bienvenue sur BRAVO' !", message:"Découvrez nos formations et notre boutique.", read:true, createdAt:{ seconds: Date.now()/1000 - 86400 } },
];

export default NotificationBell;

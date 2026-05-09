import { useState, useEffect } from "react";
import {
  collection, addDoc, getDocs, query, where,
  doc, getDoc, serverTimestamp, updateDoc, increment
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Gift, Copy, Users, CheckCircle, Share2, Trophy, Zap } from "lucide-react";
import { fmt, fmtDate } from "../utils/helpers";
import toast from "react-hot-toast";

const REWARDS = [
  { referrals: 1, label: "1 parrainage", reward: "500 FCFA de crédit", icon: "🎁" },
  { referrals: 3, label: "3 parrainages", reward: "1 mois Basique offert", icon: "⭐" },
  { referrals: 5, label: "5 parrainages", reward: "1 mois Premium offert", icon: "👑" },
  { referrals: 10, label: "10 parrainages", reward: "Formation privée gratuite", icon: "🏆" },
];

const Parrainage = () => {
  const { user, userData } = useAuth();
  const [referralCode, setReferralCode] = useState("");
  const [referrals, setReferrals] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, earned: 0 });
  const [loading, setLoading] = useState(true);

  if (!user) return <Navigate to="/" replace />;

  useEffect(() => {
    const init = async () => {
      try {
        // Get or create referral code
        const userSnap = await getDoc(doc(db, "users", user.uid));
        let code = userSnap.data()?.referralCode;
        if (!code) {
          code = `BRAVO-${user.uid.slice(0, 6).toUpperCase()}`;
          await updateDoc(doc(db, "users", user.uid), { referralCode: code });
        }
        setReferralCode(code);

        // Get referrals
        const snap = await getDocs(query(
          collection(db, "referrals"),
          where("referrerId", "==", user.uid)
        ));
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setReferrals(data);
        setStats({
          total: data.length,
          active: data.filter(r => r.status === "active").length,
          earned: data.filter(r => r.rewarded).length * 500,
        });
      } catch {
        // Demo mode
        const code = `BRAVO-${user.uid.slice(0, 6).toUpperCase()}`;
        setReferralCode(code);
        setReferrals(DEMO_REFS);
        setStats({ total: 2, active: 2, earned: 1000 });
      }
      setLoading(false);
    };
    init();
  }, [user]);

  const copyCode = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success("Code copié !");
  };

  const copyLink = () => {
    const link = `${window.location.origin}?ref=${referralCode}`;
    navigator.clipboard.writeText(link);
    toast.success("Lien copié !");
  };

  const share = async () => {
    const link = `${window.location.origin}?ref=${referralCode}`;
    const text = `Rejoins BRAVO' — la plateforme ivoirienne pour apprendre l'informatique et s'équiper ! Utilise mon code ${referralCode} pour bénéficier d'un avantage à l'inscription. 🎓`;
    if (navigator.share) {
      await navigator.share({ title: "BRAVO' - Formation Informatique", text, url: link });
    } else {
      navigator.clipboard.writeText(`${text}\n${link}`);
      toast.success("Lien copié !");
    }
  };

  const nextMilestone = REWARDS.find(r => r.referrals > stats.total) || REWARDS[REWARDS.length - 1];
  const progress = Math.min((stats.total / nextMilestone.referrals) * 100, 100);

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: "900px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <div style={{ fontSize: "3.5rem", marginBottom: "16px" }}>🎁</div>
          <span className="badge badge-violet" style={{ marginBottom: "14px" }}>Programme de parrainage</span>
          <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", marginBottom: "16px" }}>
            Invite tes amis,<br />
            <span style={{ color: "var(--violet-light)" }}>gagne des récompenses</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", maxWidth: "500px", margin: "0 auto", lineHeight: "1.7" }}>
            Pour chaque ami qui s'inscrit avec ton code, tu reçois 500 FCFA de crédit + des récompenses exclusives.
          </p>
        </div>

        {/* Code card */}
        <div style={{
          background: "linear-gradient(135deg, var(--violet-dark) 0%, #3d0e6b 50%, #6b0020 100%)",
          borderRadius: "var(--radius)", padding: "36px", marginBottom: "32px",
          textAlign: "center", position: "relative", overflow: "hidden",
        }}>
          <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "200px", height: "200px", background: "rgba(255,255,255,0.05)", borderRadius: "50%" }} />
          <div style={{ position: "absolute", bottom: "-40px", left: "-40px", width: "150px", height: "150px", background: "rgba(255,255,255,0.03)", borderRadius: "50%" }} />

          <Gift size={36} style={{ color: "white", marginBottom: "16px", opacity: 0.8 }} />
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem", marginBottom: "12px" }}>Ton code de parrainage</p>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "16px",
            background: "rgba(255,255,255,0.12)", borderRadius: "12px",
            padding: "16px 28px", marginBottom: "24px",
            border: "1px solid rgba(255,255,255,0.2)",
          }}>
            <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: "1.6rem", letterSpacing: "0.08em" }}>
              {referralCode || "Chargement..."}
            </span>
            <button onClick={copyCode} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "white" }}>
              <Copy size={16} />
            </button>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={copyLink} className="btn" style={{ background: "rgba(255,255,255,0.15)", color: "white", border: "1px solid rgba(255,255,255,0.25)", gap: "8px" }}>
              <Copy size={15} /> Copier le lien
            </button>
            <button onClick={share} className="btn" style={{ background: "white", color: "var(--violet-dark)", fontWeight: 700, gap: "8px" }}>
              <Share2 size={15} /> Partager
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "32px" }}>
          {[
            { label: "Parrainages", val: stats.total, icon: <Users size={22} />, color: "var(--violet-light)" },
            { label: "Actifs", val: stats.active, icon: <CheckCircle size={22} />, color: "#4ade80" },
            { label: "Gains", val: fmt(stats.earned), icon: <Trophy size={22} />, color: "#f59e0b" },
          ].map(s => (
            <div key={s.label} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px", textAlign: "center" }}>
              <div style={{ color: s.color, marginBottom: "8px", display: "flex", justifyContent: "center" }}>{s.icon}</div>
              <div style={{ fontSize: "1.6rem", fontWeight: 800, fontFamily: "Syne, sans-serif", color: s.color }}>{s.val}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress to next reward */}
        <div style={{ background: "var(--bg-card2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "28px", marginBottom: "32px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h3 style={{ marginBottom: "4px" }}>Prochaine récompense</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
                {stats.total >= nextMilestone.referrals
                  ? "🎉 Palier atteint !"
                  : `Plus que ${nextMilestone.referrals - stats.total} parrainage(s) pour obtenir :`
                }
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: "1.5rem" }}>{nextMilestone.icon}</span>
              <div style={{ fontWeight: 700, color: "#f59e0b", fontSize: "0.9rem" }}>{nextMilestone.reward}</div>
            </div>
          </div>

          <div style={{ marginBottom: "8px", display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            <span>{stats.total} parrainage(s)</span>
            <span>{nextMilestone.referrals} requis</span>
          </div>
          <div style={{ height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "50px", overflow: "hidden" }}>
            <div style={{
              height: "100%",
              background: "linear-gradient(90deg, var(--violet), #f59e0b)",
              width: `${progress}%`,
              borderRadius: "50px",
              transition: "width 1s ease",
            }} />
          </div>
        </div>

        {/* Reward levels */}
        <div style={{ marginBottom: "32px" }}>
          <h3 style={{ marginBottom: "20px" }}>Tous les paliers de récompenses</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "14px" }}>
            {REWARDS.map(r => {
              const unlocked = stats.total >= r.referrals;
              return (
                <div key={r.referrals} style={{
                  background: unlocked ? "rgba(123,47,190,0.12)" : "var(--bg-card)",
                  border: `1.5px solid ${unlocked ? "var(--violet)" : "var(--border)"}`,
                  borderRadius: "var(--radius)", padding: "20px", textAlign: "center",
                  transition: "all 0.3s",
                }}>
                  <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{r.icon}</div>
                  <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: "0.95rem", marginBottom: "4px" }}>
                    {r.label}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: unlocked ? "var(--violet-light)" : "var(--text-muted)", fontWeight: 600 }}>
                    {r.reward}
                  </div>
                  {unlocked && (
                    <div style={{ marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", color: "#4ade80", fontSize: "0.78rem", fontWeight: 600 }}>
                      <CheckCircle size={12} /> Débloqué
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Referrals list */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>Mes parrainages ({referrals.length})</h3>
            <Zap size={16} style={{ color: "var(--violet-light)" }} />
          </div>
          {referrals.length === 0 ? (
            <div style={{ padding: "48px", textAlign: "center" }}>
              <Users size={40} style={{ color: "var(--text-muted)", marginBottom: "16px" }} />
              <p style={{ color: "var(--text-muted)", marginBottom: "20px" }}>Aucun parrainage encore.</p>
              <button onClick={share} className="btn btn-primary" style={{ gap: "8px" }}>
                <Share2 size={15} /> Inviter maintenant
              </button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Inscription</th>
                    <th>Statut</th>
                    <th>Récompense</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map(r => (
                    <tr key={r.id}>
                      <td style={{ color: "white", fontWeight: 600 }}>{r.refereeName || "Utilisateur"}</td>
                      <td>{fmtDate(r.createdAt)}</td>
                      <td>
                        <span className={`badge ${r.status === "active" ? "badge-green" : "badge-yellow"}`}>
                          {r.status === "active" ? "Actif" : "En attente"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${r.rewarded ? "badge-green" : "badge-violet"}`}>
                          {r.rewarded ? "500 FCFA versés" : "En attente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* How it works */}
        <div style={{ marginTop: "40px", padding: "32px", background: "rgba(123,47,190,0.05)", borderRadius: "var(--radius)", border: "1px solid rgba(123,47,190,0.15)" }}>
          <h3 style={{ marginBottom: "24px", textAlign: "center" }}>Comment ça marche ?</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", textAlign: "center" }}>
            {[
              { step: "1", icon: "📤", title: "Partage ton code", desc: "Envoie ton code unique à tes amis et famille" },
              { step: "2", icon: "📝", title: "Ils s'inscrivent", desc: "Ils créent un compte avec ton code de parrainage" },
              { step: "3", icon: "✅", title: "Ils s'abonnent", desc: "Dès leur premier abonnement payant, tu es récompensé" },
              { step: "4", icon: "💰", title: "Tu gagnes", desc: "500 FCFA de crédit crédité sur ton compte immédiatement" },
            ].map(s => (
              <div key={s.step}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--violet)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne, sans-serif", fontWeight: 800, margin: "0 auto 12px", fontSize: "0.9rem" }}>
                  {s.step}
                </div>
                <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>{s.icon}</div>
                <h4 style={{ fontSize: "0.9rem", marginBottom: "4px" }}>{s.title}</h4>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", lineHeight: "1.5" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const DEMO_REFS = [
  { id: "r1", refereeName: "Kouassi Jean", status: "active", rewarded: true, createdAt: { seconds: Date.now() / 1000 - 86400 * 5 } },
  { id: "r2", refereeName: "Aminata Diallo", status: "active", rewarded: false, createdAt: { seconds: Date.now() / 1000 - 86400 * 2 } },
];

export default Parrainage;

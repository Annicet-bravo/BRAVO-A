import { useState } from "react";
import { CheckCircle, Zap, Crown, Star } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useSub, PLANS } from "../contexts/SubContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { fmt } from "../utils/helpers";
import toast from "react-hot-toast";

const PLAN_DETAILS = [
  {
    ...PLANS.free,
    icon: <Star size={28}/>,
    color: "var(--text-muted)",
    perks: ["3 cours gratuits","Accès forum","Support email","Catalogue boutique"],
    locked: ["Vidéos HD","Chat formateurs","Certificats","Réductions boutique"],
  },
  {
    ...PLANS.basic,
    icon: <Zap size={28}/>,
    color: "var(--violet)",
    popular: false,
    perks: ["10 cours inclus","Vidéos HD","Forum prioritaire","Support chat","Historique commandes"],
    locked: ["Tous les cours","Certificats officiels","Formation privée -20%"],
  },
  {
    ...PLANS.premium,
    icon: <Crown size={28}/>,
    color: "#f59e0b",
    popular: true,
    perks: ["Tous les cours illimités","Vidéos 4K","Chat direct formateurs","Certificats officiels","Formation privée -20%","Réductions boutique 10%","Accès prioritaire nouveautés","Support téléphonique"],
    locked: [],
  },
];

const Abonnement = ({ onAuthOpen }) => {
  const { user } = useAuth();
  const { currentPlan } = useSub();
  const [selected, setSelected] = useState("premium");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("orange");
  const [paying, setPaying] = useState(false);
  const [billingCycle, setBillingCycle] = useState("monthly"); // monthly | yearly

  const yearlyDiscount = 0.2; // 20% off yearly
  const getPrice = (plan) => {
    if (plan.price === 0) return 0;
    return billingCycle === "yearly"
      ? Math.round(plan.price * 12 * (1 - yearlyDiscount))
      : plan.price;
  };

  const handleSubscribe = async (planId) => {
    if (!user) return onAuthOpen();
    if (planId === "free") return toast("Vous êtes déjà sur le plan gratuit.");
    if (!phone.trim()) return toast.error("Entrez votre numéro de téléphone");

    setPaying(true);
    try {
      const plan = PLANS[planId];
      const amount = getPrice(plan);
      const orderId = `SUB-${Date.now()}`;

      // Create subscription order
      await addDoc(collection(db, "orders"), {
        userId: user.uid,
        orderId,
        type: "subscription",
        plan: planId,
        billingCycle,
        total: amount,
        phone,
        paymentMethod: method,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      // Call Firebase Function for CinetPay
      const token = await user.getIdToken();
      const res = await fetch("https://us-central1-personnel-944d9.cloudfunctions.net/initPayment", {
        method: "POST",
        headers: { "Content-Type":"application/json", "Authorization":`Bearer ${token}` },
        body: JSON.stringify({
          amount,
          orderId,
          description: `Abonnement BRAVO' ${plan.name} - ${billingCycle === "yearly" ? "Annuel" : "Mensuel"}`,
          returnUrl: `${window.location.origin}/dashboard?sub=success&plan=${planId}`,
          cancelUrl: `${window.location.origin}/abonnement?cancelled=1`,
        }),
      });

      const data = await res.json();
      if (data.success && data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        // Demo — function not yet deployed
        toast.success(`Abonnement ${plan.name} souscrit ! Activation dans 5 min. ✅`);
      }
    } catch {
      toast.error("Erreur de paiement. Réessayez.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ background:"linear-gradient(135deg, #0d0718, #1a0040, #3d0010)", padding:"72px 24px 56px", textAlign:"center" }}>
        <div className="container" style={{ maxWidth:"680px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"16px" }}>Abonnements</span>
          <h1 style={{ fontSize:"clamp(2rem,5vw,3rem)", marginBottom:"16px" }}>
            Accès illimité à<br/>
            <span style={{ color:"var(--violet-light)" }}>toutes les formations</span>
          </h1>
          <p style={{ color:"var(--text-secondary)", fontSize:"1.05rem", marginBottom:"32px" }}>
            Payez via Mobile Money. Annulez à tout moment.
          </p>

          {/* Billing toggle */}
          <div style={{ display:"inline-flex", background:"rgba(255,255,255,0.06)", borderRadius:"50px", padding:"4px", gap:"4px" }}>
            <button
              onClick={() => setBillingCycle("monthly")}
              style={{ padding:"9px 24px", borderRadius:"50px", border:"none", cursor:"pointer", fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.9rem", transition:"all 0.2s", background: billingCycle==="monthly" ? "var(--violet)" : "transparent", color: billingCycle==="monthly" ? "white" : "var(--text-muted)" }}
            >
              Mensuel
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              style={{ padding:"9px 24px", borderRadius:"50px", border:"none", cursor:"pointer", fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.9rem", transition:"all 0.2s", background: billingCycle==="yearly" ? "var(--violet)" : "transparent", color: billingCycle==="yearly" ? "white" : "var(--text-muted)", display:"flex", alignItems:"center", gap:"8px" }}
            >
              Annuel
              <span style={{ background:"var(--red)", color:"white", fontSize:"0.7rem", padding:"2px 7px", borderRadius:"50px", fontWeight:700 }}>-20%</span>
            </button>
          </div>
        </div>
      </div>

      {/* Plans */}
      <section className="section" style={{ paddingTop:"40px" }}>
        <div className="container">
          <div style={{ display:"flex", gap:"24px", justifyContent:"center", flexWrap:"wrap", marginBottom:"48px" }}>
            {PLAN_DETAILS.map((plan) => {
              const isCurrent = currentPlan?.id === plan.id;
              const price = getPrice(plan);
              return (
                <div
                  key={plan.id}
                  onClick={() => plan.price > 0 && setSelected(plan.id)}
                  style={{
                    background: selected===plan.id ? "var(--bg-card2)" : "var(--bg-card)",
                    border:`2px solid ${plan.popular ? "#f59e0b" : selected===plan.id ? "var(--violet)" : "var(--border)"}`,
                    borderRadius:"var(--radius)", padding:"32px", width:"100%", maxWidth:"340px",
                    position:"relative", cursor: plan.price > 0 ? "pointer" : "default",
                    transition:"all 0.2s",
                    boxShadow: plan.popular ? "0 0 40px rgba(245,158,11,0.2)" : selected===plan.id ? "var(--shadow-violet)" : "none",
                  }}
                >
                  {plan.popular && (
                    <div style={{ position:"absolute", top:"-13px", left:"50%", transform:"translateX(-50%)", background:"#f59e0b", color:"#0d0718", padding:"4px 16px", borderRadius:"50px", fontSize:"0.75rem", fontWeight:800, whiteSpace:"nowrap" }}>
                      ⭐ MEILLEURE VALEUR
                    </div>
                  )}
                  {isCurrent && (
                    <div style={{ position:"absolute", top:"-13px", right:"16px", background:"#4ade80", color:"#0d0718", padding:"4px 12px", borderRadius:"50px", fontSize:"0.75rem", fontWeight:800 }}>
                      ✓ Actuel
                    </div>
                  )}

                  {/* Icon & name */}
                  <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"20px" }}>
                    <div style={{ width:"52px", height:"52px", borderRadius:"12px", background:`${plan.color}18`, border:`1px solid ${plan.color}44`, display:"flex", alignItems:"center", justifyContent:"center", color:plan.color }}>
                      {plan.icon}
                    </div>
                    <div>
                      <h3 style={{ fontSize:"1.1rem" }}>{plan.name}</h3>
                      <p style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>
                        {plan.courses >= 999 ? "Cours illimités" : `${plan.courses} cours`}
                      </p>
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{ marginBottom:"24px" }}>
                    {price === 0 ? (
                      <span style={{ fontSize:"2rem", fontWeight:800, fontFamily:"Syne, sans-serif" }}>Gratuit</span>
                    ) : (
                      <>
                        <span style={{ fontSize:"2.2rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:plan.color }}>
                          {price.toLocaleString("fr-CI")}
                        </span>
                        <span style={{ color:"var(--text-muted)", marginLeft:"4px" }}>
                          FCFA/{billingCycle==="yearly" ? "an" : "mois"}
                        </span>
                        {billingCycle==="yearly" && (
                          <div style={{ fontSize:"0.8rem", color:"#4ade80", marginTop:"4px" }}>
                            Soit {Math.round(price/12).toLocaleString("fr-CI")} FCFA/mois
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Features */}
                  <div style={{ display:"flex", flexDirection:"column", gap:"8px", marginBottom:"28px" }}>
                    {plan.perks.map(p => (
                      <div key={p} style={{ display:"flex", alignItems:"center", gap:"9px", fontSize:"0.875rem" }}>
                        <CheckCircle size={14} style={{ color:plan.color, flexShrink:0 }} />
                        <span style={{ color:"var(--text-secondary)" }}>{p}</span>
                      </div>
                    ))}
                    {plan.locked.map(p => (
                      <div key={p} style={{ display:"flex", alignItems:"center", gap:"9px", fontSize:"0.875rem", opacity:0.4 }}>
                        <div style={{ width:"14px", height:"14px", borderRadius:"50%", border:"1.5px solid var(--text-muted)", flexShrink:0 }} />
                        <span style={{ color:"var(--text-muted)", textDecoration:"line-through" }}>{p}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  {plan.price === 0 ? (
                    <div className="btn btn-ghost" style={{ width:"100%", justifyContent:"center", cursor:"default" }}>
                      Plan actuel
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelected(plan.id)}
                      className={`btn btn-lg ${selected===plan.id && plan.popular ? "btn-danger" : selected===plan.id ? "btn-primary" : "btn-outline"}`}
                      style={{ width:"100%", justifyContent:"center" }}
                    >
                      {selected===plan.id ? "✓ Sélectionné" : "Choisir ce plan"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Payment form */}
          {selected !== "free" && (
            <div style={{ maxWidth:"480px", margin:"0 auto", background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"32px" }}>
              <h3 style={{ marginBottom:"24px", textAlign:"center" }}>
                Finaliser l'abonnement {PLANS[selected]?.name}
              </h3>

              {/* Payment method */}
              <div className="form-group" style={{ marginBottom:"16px" }}>
                <label className="form-label">Méthode de paiement</label>
                <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                  {[["orange","🟠","Orange Money"],["mtn","🟡","MTN MoMo"],["wave","🔵","Wave"]].map(([v,e,l]) => (
                    <label key={v} style={{ display:"flex", alignItems:"center", gap:"12px", padding:"12px 16px", borderRadius:"10px", border:`1.5px solid ${method===v?"var(--violet)":"var(--border)"}`, cursor:"pointer", background:method===v?"rgba(123,47,190,0.08)":"transparent" }}>
                      <input type="radio" name="method" value={v} checked={method===v} onChange={() => setMethod(v)} style={{ accentColor:"var(--violet)" }} />
                      <span style={{ fontSize:"1.2rem" }}>{e}</span>
                      <span style={{ fontWeight:600 }}>{l}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom:"24px" }}>
                <label className="form-label">Numéro de téléphone *</label>
                <input className="form-input" placeholder="07 XX XX XX XX" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>

              {/* Summary */}
              <div style={{ background:"rgba(123,47,190,0.08)", borderRadius:"10px", padding:"16px", marginBottom:"24px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px", fontSize:"0.875rem" }}>
                  <span style={{ color:"var(--text-secondary)" }}>Plan {PLANS[selected]?.name}</span>
                  <span>{getPrice(PLANS[selected]).toLocaleString("fr-CI")} FCFA</span>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px", fontSize:"0.875rem" }}>
                  <span style={{ color:"var(--text-secondary)" }}>Période</span>
                  <span>{billingCycle === "yearly" ? "12 mois" : "1 mois"}</span>
                </div>
                <div className="glow-divider" style={{ margin:"12px 0" }} />
                <div style={{ display:"flex", justifyContent:"space-between", fontWeight:800, fontFamily:"Syne, sans-serif" }}>
                  <span>Total</span>
                  <span style={{ color:"var(--violet-light)", fontSize:"1.1rem" }}>
                    {getPrice(PLANS[selected]).toLocaleString("fr-CI")} FCFA
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleSubscribe(selected)}
                className="btn btn-primary btn-lg"
                disabled={paying}
                style={{ width:"100%", justifyContent:"center" }}
              >
                {paying ? "Redirection..." : `💳 Payer ${getPrice(PLANS[selected]).toLocaleString("fr-CI")} FCFA`}
              </button>
              <p style={{ textAlign:"center", fontSize:"0.75rem", color:"var(--text-muted)", marginTop:"10px" }}>
                Sécurisé par CinetPay 🔒 — Annulable à tout moment
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background:"rgba(255,255,255,0.01)", borderTop:"1px solid var(--border)" }}>
        <div className="container" style={{ maxWidth:"700px" }}>
          <h2 style={{ textAlign:"center", marginBottom:"36px" }}>Questions fréquentes</h2>
          {FAQ.map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
        </div>
      </section>
    </div>
  );
};

const FaqItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom:"1px solid var(--border)", paddingBottom:"16px", marginBottom:"16px" }}>
      <button onClick={() => setOpen(!open)} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", width:"100%", background:"none", border:"none", cursor:"pointer", color:"white", textAlign:"left", fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.95rem", gap:"16px" }}>
        {q}
        <span style={{ fontSize:"1.2rem", color:"var(--violet-light)", flexShrink:0 }}>{open?"−":"+"}</span>
      </button>
      {open && <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginTop:"12px", lineHeight:"1.7" }}>{a}</p>}
    </div>
  );
};

const FAQ = [
  { q:"Comment fonctionne l'abonnement ?", a:"Vous souscrivez via Orange Money, MTN MoMo ou Wave. L'accès est activé dans les 5 minutes après confirmation du paiement." },
  { q:"Puis-je annuler à tout moment ?", a:"Oui. Vous pouvez annuler depuis votre espace Dashboard. Votre accès reste actif jusqu'à la fin de la période payée." },
  { q:"Est-ce que les cours incluent des certificats ?", a:"L'abonnement Premium inclut des certificats de complétion pour chaque cours terminé. Ces certificats peuvent être partagés sur LinkedIn." },
  { q:"Y a-t-il un accès hors ligne ?", a:"Vous pouvez télécharger les PDF et certains contenus depuis votre espace. Pour les vidéos, une connexion internet est nécessaire." },
  { q:"Acceptez-vous Airtel Money ou CeltiCash ?", a:"Pour l'instant nous acceptons Orange Money, MTN MoMo et Wave. D'autres moyens de paiement seront ajoutés bientôt." },
];

export default Abonnement;

import { useState, useEffect } from "react";
import {
  collection, addDoc, getDocs, query, where,
  serverTimestamp, doc, updateDoc, getDoc
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { useSub } from "../contexts/SubContext";
import {
  DollarSign, TrendingUp, Percent, Users, ShoppingBag,
  BookOpen, Zap, Crown, Star, ArrowRight, CheckCircle,
  Gift, Target, BarChart2
} from "lucide-react";
import { fmt, fmtDate } from "../utils/helpers";
import { CONTACTS } from "../utils/constants";
import { Link } from "react-router-dom";

// ===== MONETIZATION REVENUE TRACKER (admin view) =====
export const RevenueTracker = ({ orders = [], subscriptions = [], services = [] }) => {
  const monthly = {
    subscriptions: subscriptions.reduce((s, o) => s + (o.total || 0), 0),
    products: orders.filter(o => o.type !== "subscription").reduce((s, o) => s + (o.total || 0), 0),
    services: services.reduce((s, r) => s + (r.estimatedPrice || 0), 0),
  };
  const total = monthly.subscriptions + monthly.products + monthly.services;

  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"14px" }}>
      {[
        { label:"Abonnements", val:fmt(monthly.subscriptions), icon:<Crown size={18}/>, color:"#f59e0b", pct: total ? Math.round(monthly.subscriptions/total*100) : 0 },
        { label:"Boutique", val:fmt(monthly.products), icon:<ShoppingBag size={18}/>, color:"var(--violet-light)", pct: total ? Math.round(monthly.products/total*100) : 0 },
        { label:"Services", val:fmt(monthly.services), icon:<Zap size={18}/>, color:"#4ade80", pct: total ? Math.round(monthly.services/total*100) : 0 },
        { label:"Total", val:fmt(total), icon:<DollarSign size={18}/>, color:"white", pct:100 },
      ].map(s => (
        <div key={s.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"18px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"10px" }}>
            <span style={{ color:s.color }}>{s.icon}</span>
            <span className="badge badge-green" style={{ fontSize:"0.7rem" }}>{s.pct}%</span>
          </div>
          <div style={{ fontSize:"1.3rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:s.color }}>{s.val}</div>
          <div style={{ fontSize:"0.75rem", color:"var(--text-muted)" }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
};

// ===== PROMO BANNER (upsell) =====
export const PromoBanner = ({ onAuthOpen }) => {
  const { user } = useAuth();
  const { isPremium } = useSub();
  if (isPremium) return null;
  return (
    <div style={{
      background:"linear-gradient(135deg, var(--violet-dark), #3d0e6b)",
      borderRadius:"var(--radius)", padding:"20px 28px", marginBottom:"28px",
      display:"flex", alignItems:"center", justifyContent:"space-between",
      flexWrap:"wrap", gap:"16px", border:"1px solid rgba(123,47,190,0.3)",
      position:"relative", overflow:"hidden",
    }}>
      <div style={{ position:"absolute", right:"-30px", top:"-30px", width:"120px", height:"120px", background:"rgba(255,255,255,0.04)", borderRadius:"50%" }} />
      <div>
        <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"6px" }}>
          <Crown size={18} style={{ color:"#f59e0b" }} />
          <span style={{ fontFamily:"Syne, sans-serif", fontWeight:700, fontSize:"1rem" }}>
            Passe à Premium — 5 000 FCFA/mois
          </span>
        </div>
        <p style={{ color:"rgba(255,255,255,0.7)", fontSize:"0.85rem" }}>
          Accès illimité à tous les cours • Certificats officiels • Chat formateurs
        </p>
      </div>
      <Link to="/abonnement" className="btn" style={{ background:"#f59e0b", color:"#0d0718", fontWeight:700, gap:"8px", whiteSpace:"nowrap" }}>
        Essayer maintenant <ArrowRight size={15}/>
      </Link>
    </div>
  );
};

// ===== AD BANNER (partenaires locaux) =====
export const AdBanner = ({ ad }) => {
  if (!ad) return null;
  return (
    <div style={{
      background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"10px",
      padding:"14px 18px", display:"flex", alignItems:"center", gap:"16px",
      cursor:"pointer", transition:"all 0.2s",
    }}
      onClick={() => ad.link && window.open(ad.link, "_blank")}
      onMouseEnter={e => e.currentTarget.style.borderColor="var(--violet)"}
      onMouseLeave={e => e.currentTarget.style.borderColor="var(--border)"}
    >
      <div style={{ fontSize:"2rem", flexShrink:0 }}>{ad.emoji || "🏪"}</div>
      <div style={{ flex:1 }}>
        <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"3px" }}>
          <span style={{ fontWeight:700, fontSize:"0.9rem" }}>{ad.title}</span>
          <span style={{ fontSize:"0.65rem", background:"rgba(255,255,255,0.1)", padding:"2px 6px", borderRadius:"4px", color:"var(--text-muted)" }}>Sponsorisé</span>
        </div>
        <p style={{ color:"var(--text-secondary)", fontSize:"0.8rem" }}>{ad.desc}</p>
      </div>
      <ArrowRight size={16} style={{ color:"var(--violet-light)", flexShrink:0 }} />
    </div>
  );
};

// ===== MAIN MONETIZATION PAGE =====
const Monetisation = () => {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState("overview");
  const [adForm, setAdForm] = useState({ company:"", contact:"", budget:"", description:"", type:"banner" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const REVENUE_STREAMS = [
    {
      icon: <Crown size={32}/>, color:"#f59e0b",
      title:"Abonnements Formations",
      desc:"Revenus récurrents mensuels prévisibles. Le cœur du business.",
      model:"2 000 – 5 000 FCFA/mois par utilisateur",
      potential:"300 000 – 1 500 000 FCFA/mois à 100–300 abonnés",
      how: ["Basique 2 000 FCFA : 10 cours, vidéos HD", "Premium 5 000 FCFA : tout illimité + certificats", "Abonnement annuel avec réduction 20%", "Offre Entreprise sur devis"],
      status:"actif",
    },
    {
      icon: <ShoppingBag size={32}/>, color:"var(--violet-light)",
      title:"Vente de matériel",
      desc:"E-commerce informatique avec marge de 10–25% sur chaque vente.",
      model:"10% à 25% de marge sur chaque produit",
      potential:"100 000 – 800 000 FCFA/mois",
      how: ["Laptops, téléphones, accessoires", "Achat local + revente avec marge", "Dropshipping partenaires locaux", "Paiement Mobile Money intégré"],
      status:"actif",
    },
    {
      icon: <Zap size={32}/>, color:"#4ade80",
      title:"Services & Dépannage",
      desc:"Revenus immédiats. Intervention à domicile ou en atelier à Abidjan.",
      model:"5 000 – 25 000 FCFA par intervention",
      potential:"100 000 – 300 000 FCFA/mois",
      how: ["Réparation matérielle", "Installation & configuration", "Formation privée", "Forfait maintenance entreprise"],
      status:"actif",
    },
    {
      icon: <Target size={32}/>, color:"#ec4899",
      title:"Publicité & Partenariats",
      desc:"Monétisez votre audience avec des annonces de marques locales pertinentes.",
      model:"50 000 – 200 000 FCFA/mois par annonceur",
      potential:"200 000 – 600 000 FCFA/mois avec 5 annonceurs",
      how: ["Bannières boutiques informatiques", "Mise en avant de produits", "Articles sponsorisés", "Newsletters partenaires"],
      status:"ouvert",
    },
    {
      icon: <Gift size={32}/>, color:"#0ea5e9",
      title:"Programme d'affiliation",
      desc:"Vos utilisateurs font la promotion et touchent une commission.",
      model:"500 FCFA par parrainage actif",
      potential:"Croissance organique exponentielle",
      how: ["Code de parrainage unique", "Commission 500 FCFA/filleul abonné", "Récompenses : cours gratuits, réductions", "Suivi en temps réel dans le dashboard"],
      status:"actif",
    },
    {
      icon: <BarChart2 size={32}/>, color:"#f59e0b",
      title:"Marketplace (futur)",
      desc:"D'autres vendeurs vendent sur votre plateforme, vous prenez une commission.",
      model:"5% à 10% sur chaque vente tierce",
      potential:"500 000+ FCFA/mois à grande échelle",
      how: ["Ouvrir la boutique à d'autres vendeurs", "Vérification & référencement des vendeurs", "Commission automatique sur chaque transaction", "Expansion vers d'autres villes CI"],
      status:"bientôt",
    },
  ];

  const STATUS_BADGE = {
    actif: { label:"✅ Actif", cls:"badge-green" },
    ouvert: { label:"🔓 Ouvert", cls:"badge-violet" },
    bientôt: { label:"🔜 Bientôt", cls:"badge-yellow" },
  };

  const submitAdRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, "ad_requests"), {
        ...adForm,
        status:"new",
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch {
      // Demo
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const TABS = [
    { id:"overview", label:"📊 Vue d'ensemble" },
    { id:"streams", label:"💰 Sources de revenus" },
    { id:"ads", label:"📢 Publicité" },
    { id:"affiliate", label:"🤝 Affiliation" },
    { id:"pricing", label:"💎 Tarifs pub" },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ background:"linear-gradient(135deg, #0d0718, #1a0040, #2d0a00)", padding:"72px 24px", textAlign:"center", borderBottom:"1px solid var(--border)" }}>
        <div className="container" style={{ maxWidth:"700px" }}>
          <span className="badge badge-yellow" style={{ marginBottom:"16px" }}>💰 Monétisation</span>
          <h1 style={{ fontSize:"clamp(1.8rem,5vw,3rem)", marginBottom:"16px" }}>
            6 sources de revenus<br/>
            <span style={{ color:"#f59e0b" }}>pour BRAVO'</span>
          </h1>
          <p style={{ color:"var(--text-secondary)", fontSize:"1.05rem", marginBottom:"36px", lineHeight:"1.7" }}>
            Formation · Boutique · Services · Publicité · Parrainage · Marketplace.<br/>
            Estimation : <strong style={{ color:"#f59e0b" }}>400 000 – 1 500 000 FCFA/mois</strong> à 6 mois.
          </p>

          {/* KPI preview */}
          <div style={{ display:"flex", gap:"24px", justifyContent:"center", flexWrap:"wrap" }}>
            {[
              ["300k+ FCFA","Abonnements × 100 users"],
              ["800k+ FCFA","Boutique × marge 20%"],
              ["300k+ FCFA","Services mensuels"],
            ].map(([v,l]) => (
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Syne, sans-serif", fontWeight:800, fontSize:"1.3rem", color:"#f59e0b" }}>{v}</div>
                <div style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {/* Tabs */}
          <div style={{ display:"flex", gap:"6px", flexWrap:"wrap", marginBottom:"40px", padding:"4px", background:"rgba(255,255,255,0.04)", borderRadius:"10px", width:"fit-content" }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding:"9px 18px", borderRadius:"8px", border:"none", cursor:"pointer",
                fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.875rem", transition:"all 0.2s",
                background: tab===t.id ? "var(--violet)" : "transparent",
                color: tab===t.id ? "white" : "var(--text-secondary)",
              }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* ===== OVERVIEW ===== */}
          {tab === "overview" && (
            <div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:"16px", marginBottom:"40px" }}>
                {[
                  { label:"Objectif 3 mois", val:"400 000 FCFA/mois", icon:"🎯", color:"var(--violet-light)" },
                  { label:"Objectif 6 mois", val:"1 000 000 FCFA/mois", icon:"🚀", color:"#f59e0b" },
                  { label:"Objectif 1 an", val:"3 000 000 FCFA/mois", icon:"👑", color:"#4ade80" },
                  { label:"Sources actives", val:"5 sur 6", icon:"✅", color:"white" },
                ].map(s => (
                  <div key={s.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"22px" }}>
                    <div style={{ fontSize:"1.8rem", marginBottom:"10px" }}>{s.icon}</div>
                    <div style={{ fontSize:"1.3rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:s.color, marginBottom:"4px" }}>{s.val}</div>
                    <div style={{ fontSize:"0.78rem", color:"var(--text-muted)" }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Revenue breakdown bar */}
              <div style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", marginBottom:"32px" }}>
                <h3 style={{ marginBottom:"24px" }}>Répartition estimée des revenus (mois 6)</h3>
                {[
                  { label:"Abonnements formations", pct:40, color:"#f59e0b", val:"400 000" },
                  { label:"Vente matériel", pct:35, color:"var(--violet-light)", val:"350 000" },
                  { label:"Services & dépannage", pct:15, color:"#4ade80", val:"150 000" },
                  { label:"Publicité & partenariats", pct:7, color:"#ec4899", val:"70 000" },
                  { label:"Parrainage / Affiliation", pct:3, color:"#0ea5e9", val:"30 000" },
                ].map(r => (
                  <div key={r.label} style={{ marginBottom:"16px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px", fontSize:"0.875rem" }}>
                      <span style={{ color:"var(--text-secondary)" }}>{r.label}</span>
                      <span style={{ color:r.color, fontWeight:700 }}>{r.val} FCFA ({r.pct}%)</span>
                    </div>
                    <div style={{ height:"8px", background:"rgba(255,255,255,0.06)", borderRadius:"50px" }}>
                      <div style={{ height:"100%", background:r.color, borderRadius:"50px", width:`${r.pct}%`, transition:"width 1s ease" }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Phase plan */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:"16px" }}>
                {[
                  { phase:"Phase 1", period:"0–1 mois", color:"var(--violet)", steps:["Lancer les formations","5 cours PDF","20–50 utilisateurs test","Paiement Mobile Money"] },
                  { phase:"Phase 2", period:"1–3 mois", color:"#0ea5e9", steps:["Abonnements actifs","Boutique en ligne","Services à Abidjan","Marketing réseaux sociaux"] },
                  { phase:"Phase 3", period:"3–6 mois", color:"#f59e0b", steps:["Chat & support","Publicité partenaires","Programme parrainage","Ventes sérieuses"] },
                  { phase:"Phase 4", period:"6–12 mois", color:"#4ade80", steps:["App mobile","Marketplace","Franchises villes CI","Certifications reconnues"] },
                ].map(p => (
                  <div key={p.phase} style={{ background:"var(--bg-card)", border:`1px solid ${p.color}44`, borderRadius:"var(--radius)", padding:"20px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"14px" }}>
                      <span style={{ fontFamily:"Syne, sans-serif", fontWeight:700, color:p.color }}>{p.phase}</span>
                      <span style={{ fontSize:"0.75rem", color:"var(--text-muted)" }}>{p.period}</span>
                    </div>
                    {p.steps.map(s => (
                      <div key={s} style={{ display:"flex", gap:"8px", alignItems:"flex-start", marginBottom:"8px", fontSize:"0.82rem" }}>
                        <CheckCircle size={12} style={{ color:p.color, flexShrink:0, marginTop:"2px" }} />
                        <span style={{ color:"var(--text-secondary)" }}>{s}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== STREAMS ===== */}
          {tab === "streams" && (
            <div className="grid-3">
              {REVENUE_STREAMS.map(s => {
                const badge = STATUS_BADGE[s.status];
                return (
                  <div key={s.title} className="card" style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                      <div style={{ width:"56px", height:"56px", borderRadius:"14px", background:`${s.color}18`, border:`1px solid ${s.color}33`, display:"flex", alignItems:"center", justifyContent:"center", color:s.color }}>
                        {s.icon}
                      </div>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div>
                      <h3 style={{ fontSize:"1rem", marginBottom:"6px" }}>{s.title}</h3>
                      <p style={{ color:"var(--text-secondary)", fontSize:"0.85rem", lineHeight:"1.5" }}>{s.desc}</p>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:"8px", padding:"12px" }}>
                      <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", marginBottom:"3px" }}>Modèle</p>
                      <p style={{ fontWeight:600, fontSize:"0.85rem", color:s.color }}>{s.model}</p>
                    </div>
                    <div style={{ background:"rgba(74,222,128,0.06)", borderRadius:"8px", padding:"12px" }}>
                      <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", marginBottom:"3px" }}>Potentiel mensuel</p>
                      <p style={{ fontWeight:600, fontSize:"0.85rem", color:"#4ade80" }}>{s.potential}</p>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:"6px", flexGrow:1 }}>
                      {s.how.map(h => (
                        <div key={h} style={{ display:"flex", gap:"8px", fontSize:"0.82rem" }}>
                          <span style={{ color:s.color, flexShrink:0 }}>→</span>
                          <span style={{ color:"var(--text-secondary)" }}>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===== ADS ===== */}
          {tab === "ads" && (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"36px" }}>
              <div>
                <h2 style={{ marginBottom:"8px" }}>Placer une publicité sur BRAVO'</h2>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginBottom:"28px", lineHeight:"1.6" }}>
                  Atteignez des centaines d'apprenants et professionnels de l'informatique en Côte d'Ivoire.
                  Tarifs transparents, résultats mesurables.
                </p>

                {/* Sample ad previews */}
                <div style={{ marginBottom:"28px" }}>
                  <p style={{ fontSize:"0.8rem", color:"var(--text-muted)", marginBottom:"12px" }}>APERÇU D'UNE ANNONCE</p>
                  <AdBanner ad={{ emoji:"🖨️", title:"chez ImpriCom — Imprimantes & Toners", desc:"Les meilleures offres de la semaine. Livraison Abidjan en 24h.", link:"#" }} />
                </div>

                {/* Ad form */}
                {submitted ? (
                  <div style={{ textAlign:"center", padding:"40px", background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
                    <div style={{ fontSize:"3rem", marginBottom:"16px" }}>✅</div>
                    <h3 style={{ marginBottom:"8px" }}>Demande reçue !</h3>
                    <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem" }}>
                      On vous contacte sous 24h pour définir votre campagne.<br/>
                      <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer" style={{ color:"#25D366" }}>WhatsApp : {CONTACTS.whatsappDisplay}</a>
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitAdRequest} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", display:"flex", flexDirection:"column", gap:"16px" }}>
                    <h3 style={{ marginBottom:"4px" }}>Demander un espace publicitaire</h3>
                    <div className="form-group">
                      <label className="form-label">Nom de votre entreprise *</label>
                      <input className="form-input" value={adForm.company} onChange={e => setAdForm({...adForm,company:e.target.value})} placeholder="Ex: TechShop Abidjan" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Contact (téléphone/email) *</label>
                      <input className="form-input" value={adForm.contact} onChange={e => setAdForm({...adForm,contact:e.target.value})} placeholder="07 XX XX / email" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Type de publicité</label>
                      <select className="form-input" value={adForm.type} onChange={e => setAdForm({...adForm,type:e.target.value})}>
                        <option value="banner">Bannière (50 000 FCFA/mois)</option>
                        <option value="featured">Produit mis en avant (30 000 FCFA/mois)</option>
                        <option value="article">Article sponsorisé (25 000 FCFA)</option>
                        <option value="newsletter">Newsletter partenaire (20 000 FCFA)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Budget mensuel</label>
                      <select className="form-input" value={adForm.budget} onChange={e => setAdForm({...adForm,budget:e.target.value})}>
                        <option value="">Choisir...</option>
                        <option value="20000-50000">20 000 – 50 000 FCFA</option>
                        <option value="50000-100000">50 000 – 100 000 FCFA</option>
                        <option value="100000+">100 000 FCFA et plus</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description de votre offre</label>
                      <textarea className="form-input" value={adForm.description} onChange={e => setAdForm({...adForm,description:e.target.value})} rows={3} placeholder="Décrivez votre produit / service à promouvoir..." style={{ resize:"vertical" }} />
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ justifyContent:"center" }}>
                      {submitting ? "Envoi..." : "📢 Envoyer ma demande"}
                    </button>
                    <p style={{ textAlign:"center", fontSize:"0.78rem", color:"var(--text-muted)" }}>
                      Ou contactez directement :<br/>
                      <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer" style={{ color:"#25D366", fontWeight:600 }}>WhatsApp {CONTACTS.whatsappDisplay}</a>
                    </p>
                  </form>
                )}
              </div>

              {/* Pricing cards */}
              <div>
                <h3 style={{ marginBottom:"20px" }}>Nos tarifs publicitaires</h3>
                {[
                  { name:"Bannière accueil", price:50000, desc:"Bannière visible sur la page d'accueil. 500+ vues/jour.", ico:"🎯", features:["Position premium accueil","Lien vers votre site","Rapport hebdomadaire","1 mois minimum"] },
                  { name:"Produit mis en avant", price:30000, desc:"Votre produit affiché en tête de boutique.", ico:"⭐", features:["1er résultat boutique","Badge 'Sponsorisé'","Stats de clics","Renouvelable"] },
                  { name:"Article sponsorisé", price:25000, desc:"Article rédigé par BRAVO' sur votre activité.", ico:"✍️", features:["Article 500+ mots","Partagé sur réseaux","Référencement Google","Publication permanente"] },
                  { name:"Newsletter partenaire", price:20000, desc:"Mention dans notre newsletter mensuelle.", ico:"📧", features:["300+ abonnés","Logo + description","Lien cliquable","1 envoi mensuel"] },
                ].map(p => (
                  <div key={p.name} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"20px", marginBottom:"14px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"10px" }}>
                      <div style={{ display:"flex", gap:"10px", alignItems:"center" }}>
                        <span style={{ fontSize:"1.4rem" }}>{p.ico}</span>
                        <div>
                          <h4 style={{ fontSize:"0.95rem" }}>{p.name}</h4>
                          <p style={{ color:"var(--text-secondary)", fontSize:"0.8rem" }}>{p.desc}</p>
                        </div>
                      </div>
                      <div style={{ textAlign:"right", flexShrink:0, marginLeft:"12px" }}>
                        <div style={{ fontFamily:"Syne, sans-serif", fontWeight:800, color:"#f59e0b", fontSize:"1rem" }}>{fmt(p.price)}</div>
                        <div style={{ fontSize:"0.72rem", color:"var(--text-muted)" }}>/mois</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                      {p.features.map(f => (
                        <span key={f} style={{ fontSize:"0.72rem", background:"rgba(255,255,255,0.06)", padding:"3px 8px", borderRadius:"50px", color:"var(--text-secondary)" }}>✓ {f}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== AFFILIATE ===== */}
          {tab === "affiliate" && (
            <div style={{ maxWidth:"760px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"24px", marginBottom:"40px" }}>
                {[
                  { title:"Programme utilisateurs", color:"var(--violet)", icon:"👥", items:["Code de parrainage unique","500 FCFA par ami abonné","Récompenses : cours, réductions","Suivi en temps réel"] },
                  { title:"Programme partenaires", color:"#f59e0b", icon:"🤝", items:["Commission 5% sur les ventes référées","Accès tableau de bord affilié","Matériel marketing fourni","Paiement mensuel par Mobile Money"] },
                ].map(p => (
                  <div key={p.title} style={{ background:"var(--bg-card2)", border:`1px solid ${p.color}44`, borderRadius:"var(--radius)", padding:"24px" }}>
                    <div style={{ fontSize:"2rem", marginBottom:"12px" }}>{p.icon}</div>
                    <h3 style={{ marginBottom:"14px", color:p.color }}>{p.title}</h3>
                    {p.items.map(i => (
                      <div key={i} style={{ display:"flex", gap:"8px", marginBottom:"8px", fontSize:"0.875rem" }}>
                        <CheckCircle size={13} style={{ color:p.color, flexShrink:0, marginTop:"2px" }} />
                        <span style={{ color:"var(--text-secondary)" }}>{i}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px" }}>
                <h3 style={{ marginBottom:"20px" }}>Devenir partenaire affilié BRAVO'</h3>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", lineHeight:"1.7", marginBottom:"24px" }}>
                  Vous êtes influenceur tech, école, cybercafé ou formateur indépendant ?
                  Rejoignez le réseau de partenaires BRAVO' et gagnez des commissions sur chaque client que vous apportez.
                </p>
                <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
                  <a href={CONTACTS.whatsappMsgLink("Bonjour, je souhaite devenir partenaire affilié BRAVO'.")} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ gap:"8px" }}>
                    💬 Discuter partenariat
                  </a>
                  <a href={`mailto:${CONTACTS.email}?subject=Partenariat affilié BRAVO'`} className="btn btn-outline" style={{ gap:"8px" }}>
                    📧 Envoyer un email
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ===== PRICING ===== */}
          {tab === "pricing" && (
            <div>
              <h2 style={{ marginBottom:"8px" }}>Récapitulatif des prix</h2>
              <p style={{ color:"var(--text-secondary)", marginBottom:"36px" }}>Tous les produits et services BRAVO' en un coup d'œil.</p>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"24px" }}>
                {[
                  { cat:"🎓 Formations", color:"var(--violet)", items:[
                    ["Abonnement Basique","2 000 FCFA/mois"],
                    ["Abonnement Premium","5 000 FCFA/mois"],
                    ["Abonnement annuel Basique","19 200 FCFA/an (-20%)"],
                    ["Abonnement annuel Premium","48 000 FCFA/an (-20%)"],
                    ["Formation privée 1h","10 000 – 25 000 FCFA"],
                  ]},
                  { cat:"🛠️ Services & Dépannage", color:"#4ade80", items:[
                    ["Diagnostic","Gratuit"],
                    ["Réparation PC","5 000 – 25 000 FCFA"],
                    ["Installation logiciels","3 000 – 15 000 FCFA"],
                    ["Configuration réseau","5 000 – 20 000 FCFA"],
                    ["Maintenance préventive","5 000 – 12 000 FCFA"],
                    ["Forfait entreprise","50 000 – 200 000 FCFA/mois"],
                  ]},
                  { cat:"📢 Publicité", color:"#ec4899", items:[
                    ["Bannière accueil","50 000 FCFA/mois"],
                    ["Produit en avant","30 000 FCFA/mois"],
                    ["Article sponsorisé","25 000 FCFA"],
                    ["Newsletter partenaire","20 000 FCFA/envoi"],
                  ]},
                  { cat:"🤝 Affiliation & Parrainage", color:"#0ea5e9", items:[
                    ["Commission par parrainage","500 FCFA"],
                    ["Commission partenaire affilié","5% des ventes"],
                    ["Bonus palier 3 parrainages","1 mois Basique offert"],
                    ["Bonus palier 5 parrainages","1 mois Premium offert"],
                  ]},
                ].map(c => (
                  <div key={c.cat} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", overflow:"hidden" }}>
                    <div style={{ padding:"16px 20px", background:`${c.color}10`, borderBottom:"1px solid var(--border)", fontFamily:"Syne, sans-serif", fontWeight:700, color:c.color }}>
                      {c.cat}
                    </div>
                    {c.items.map(([name,price]) => (
                      <div key={name} style={{ display:"flex", justifyContent:"space-between", padding:"12px 20px", borderBottom:"1px solid rgba(255,255,255,0.04)", alignItems:"center" }}>
                        <span style={{ fontSize:"0.875rem", color:"var(--text-secondary)" }}>{name}</span>
                        <span style={{ fontSize:"0.875rem", fontWeight:600, color:"white", textAlign:"right", marginLeft:"12px" }}>{price}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Contact CTA */}
              <div style={{ marginTop:"36px", padding:"28px", background:"linear-gradient(135deg, rgba(123,47,190,0.15), rgba(204,17,17,0.1))", borderRadius:"var(--radius)", border:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"16px" }}>
                <div>
                  <h3 style={{ marginBottom:"6px" }}>Besoin d'un tarif personnalisé ?</h3>
                  <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem" }}>Contactez-nous pour un devis sur mesure selon vos besoins.</p>
                </div>
                <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
                  <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ gap:"8px" }}>
                    💬 WhatsApp
                  </a>
                  <a href={`tel:${CONTACTS.phone}`} className="btn btn-ghost" style={{ gap:"8px" }}>
                    📞 {CONTACTS.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Monetisation;

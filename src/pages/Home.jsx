import { useRef } from "react";
import { Link } from "react-router-dom";
import TestimonialsAndFAQ from "../components/TestimonialsAndFAQ";
import { Reveal, StatRow } from "../hooks/useReveal";
import {
  Monitor, ShoppingBag, MessageCircle, Shield, Zap, Users,
  ArrowRight, CheckCircle, Star, Play
} from "lucide-react";
import BravoLogo from "../components/Logo";

const Home = ({ onAuthOpen }) => {
  const featuresRef = useRef(null);

  const stats = [
    { n:"500+", l:"Étudiants actifs" },
    { n:"30+", l:"Cours disponibles" },
    { n:"200+", l:"Produits vendus" },
    { n:"98%", l:"Satisfaction" },
  ];

  const features = [
    {
      icon: <Monitor size={28} />, color:"var(--violet)",
      title: "Formations pratiques",
      desc: "Maintenance, bureautique, programmation, réseaux. Des cours conçus pour le marché ivoirien.",
    },
    {
      icon: <ShoppingBag size={28} />, color:"var(--red)",
      title: "Boutique informatique",
      desc: "Ordinateurs, téléphones, imprimantes. Matériel de qualité aux meilleurs prix.",
    },
    {
      icon: <MessageCircle size={28} />, color:"#0ea5e9",
      title: "Support en temps réel",
      desc: "Chat direct avec nos experts. Posez vos questions, obtenez des réponses immédiates.",
    },
    {
      icon: <Shield size={28} />, color:"#10b981",
      title: "100% Sécurisé",
      desc: "Paiements via Orange Money, MTN MoMo et Wave. Vos données sont protégées.",
    },
    {
      icon: <Zap size={28} />, color:"#f59e0b",
      title: "Apprentissage rapide",
      desc: "Contenus vidéo, PDF et exercices pratiques. Apprenez à votre rythme.",
    },
    {
      icon: <Users size={28} />, color:"#ec4899",
      title: "Communauté active",
      desc: "Rejoignez des centaines d'apprenants et professionnels de Côte d'Ivoire.",
    },
  ];

  const plans = [
    {
      name: "Basique",
      price: "2 000",
      period: "/mois",
      color: "var(--border)",
      perks: ["5 cours inclus","Accès PDF","Forum communautaire","Support par email"],
      cta: "Commencer",
      popular: false,
    },
    {
      name: "Premium",
      price: "5 000",
      period: "/mois",
      color: "var(--violet)",
      perks: ["Tous les cours","Vidéos HD","Chat avec formateurs","Certificats","Réductions boutique","Accès prioritaire"],
      cta: "Choisir Premium",
      popular: true,
    },
  ];

  const courses = [
    { title:"Maintenance PC", level:"Débutant", students:120, img:"🖥️" },
    { title:"Word & Excel Pro", level:"Intermédiaire", students:89, img:"📊" },
    { title:"Initiation Python", level:"Débutant", students:67, img:"🐍" },
    { title:"Réseaux & WiFi", level:"Avancé", students:45, img:"📡" },
  ];

  return (
    <div>
      {/* ===== HERO ===== */}
      <section style={{ minHeight:"90vh", display:"flex", alignItems:"center", position:"relative", overflow:"hidden" }}>
        {/* Background blobs */}
        <div style={{
          position:"absolute", width:"600px", height:"600px",
          background:"radial-gradient(circle, rgba(123,47,190,0.18) 0%, transparent 70%)",
          top:"-100px", left:"-100px", borderRadius:"50%", pointerEvents:"none",
        }} />
        <div style={{
          position:"absolute", width:"400px", height:"400px",
          background:"radial-gradient(circle, rgba(204,17,17,0.12) 0%, transparent 70%)",
          bottom:"-50px", right:"-50px", borderRadius:"50%", pointerEvents:"none",
        }} />

        <div className="container" style={{ position:"relative", zIndex:1, padding:"80px 24px" }}>
          <div style={{ maxWidth:"800px" }}>
            {/* Badge */}
            <div style={{ display:"inline-flex", alignItems:"center", gap:"8px", padding:"6px 16px", borderRadius:"50px", background:"rgba(123,47,190,0.12)", border:"1px solid rgba(123,47,190,0.3)", marginBottom:"32px" }}>
              <span style={{ width:"8px", height:"8px", borderRadius:"50%", background:"var(--violet-light)" }} />
              <span style={{ fontSize:"0.85rem", color:"var(--violet-light)", fontWeight:600 }}>Plateforme N°1 en Côte d'Ivoire</span>
            </div>

            <h1 style={{ fontSize:"clamp(2.2rem, 6vw, 4rem)", fontWeight:800, lineHeight:1.1, marginBottom:"24px" }}>
              Apprenez l'informatique{" "}
              <span style={{ color:"var(--violet-light)" }}>& équipez-vous</span>{" "}
              facilement
            </h1>

            <p style={{ fontSize:"1.15rem", color:"var(--text-secondary)", marginBottom:"40px", maxWidth:"600px", lineHeight:"1.7" }}>
              Formations pratiques, boutique informatique et support expert — tout en un seul endroit, conçu pour vous.
            </p>

            <div style={{ display:"flex", gap:"16px", flexWrap:"wrap" }}>
              <button onClick={onAuthOpen} className="btn btn-primary btn-lg" style={{ gap:"10px" }}>
                Commencer gratuitement <ArrowRight size={18} />
              </button>
              <Link to="/formations" className="btn btn-ghost btn-lg" style={{ gap:"10px" }}>
                <Play size={18} /> Voir les cours
              </Link>
            </div>

            {/* Stats row */}
            <Reveal delay={200}>
              <StatRow stats={[
                { value:500, suffix:"+", label:"Étudiants actifs" },
                { value:30, suffix:"+", label:"Cours disponibles" },
                { value:200, suffix:"+", label:"Produits vendus" },
                { value:98, suffix:"%", label:"Satisfaction" },
              ]} />
            </Reveal>
          </div>
        </div>
      </section>

      <div className="glow-divider" />

      {/* ===== FEATURES ===== */}
      <section className="section" ref={featuresRef}>
        <div className="container">
          <div style={{ textAlign:"center", marginBottom:"56px" }}>
            <span className="badge badge-violet" style={{ marginBottom:"16px" }}>Pourquoi BRAVO' ?</span>
            <h2 className="section-title">Tout ce dont tu as besoin</h2>
            <p style={{ color:"var(--text-secondary)", maxWidth:"500px", margin:"0 auto" }}>
              Une plateforme complète pensée pour les apprenants et professionnels de Côte d'Ivoire.
            </p>
          </div>
          <div className="grid-3">
            {features.map((f) => (
              <div key={f.title} className="card" style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
                <div style={{ width:"56px", height:"56px", borderRadius:"14px", background:`${f.color}22`, border:`1px solid ${f.color}44`, display:"flex", alignItems:"center", justifyContent:"center", color:f.color }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize:"1.05rem" }}>{f.title}</h3>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", lineHeight:"1.6" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COURSES PREVIEW ===== */}
      <section className="section" style={{ background:"rgba(255,255,255,0.015)", borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)" }}>
        <div className="container">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"40px", flexWrap:"wrap", gap:"16px" }}>
            <div>
              <span className="badge badge-violet" style={{ marginBottom:"12px" }}>Formations</span>
              <h2 className="section-title">Cours populaires</h2>
            </div>
            <Link to="/formations" className="btn btn-outline btn-sm" style={{ gap:"6px" }}>
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid-4">
            {courses.map((c) => (
              <div key={c.title} className="card" style={{ cursor:"pointer" }}>
                <div style={{ fontSize:"2.5rem", marginBottom:"16px", textAlign:"center", padding:"20px", background:"rgba(123,47,190,0.08)", borderRadius:"10px" }}>
                  {c.img}
                </div>
                <span className="badge badge-violet" style={{ marginBottom:"10px" }}>{c.level}</span>
                <h3 style={{ fontSize:"1rem", marginBottom:"8px" }}>{c.title}</h3>
                <p style={{ color:"var(--text-muted)", fontSize:"0.85rem" }}>{c.students} étudiants</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign:"center", marginBottom:"56px" }}>
            <span className="badge badge-red" style={{ marginBottom:"16px" }}>Tarifs</span>
            <h2 className="section-title">Abonnements formations</h2>
            <p style={{ color:"var(--text-secondary)" }}>Des prix adaptés au marché ivoirien. Payez via Mobile Money.</p>
          </div>
          <div style={{ display:"flex", gap:"24px", justifyContent:"center", flexWrap:"wrap" }}>
            {plans.map((p) => (
              <div key={p.name} style={{
                background:"var(--bg-card2)", border:`2px solid ${p.popular ? "var(--violet)" : "var(--border)"}`,
                borderRadius:"var(--radius)", padding:"36px", width:"100%", maxWidth:"360px",
                position:"relative", boxShadow: p.popular ? "var(--shadow-violet)" : "none",
              }}>
                {p.popular && (
                  <div style={{ position:"absolute", top:"-13px", left:"50%", transform:"translateX(-50%)", background:"var(--violet)", color:"white", padding:"4px 16px", borderRadius:"50px", fontSize:"0.75rem", fontWeight:700, whiteSpace:"nowrap" }}>
                    ⭐ Plus populaire
                  </div>
                )}
                <h3 style={{ fontSize:"1.1rem", marginBottom:"8px" }}>{p.name}</h3>
                <div style={{ marginBottom:"28px" }}>
                  <span style={{ fontSize:"2.4rem", fontWeight:800, fontFamily:"Syne, sans-serif", color: p.popular ? "var(--violet-light)" : "white" }}>{p.price}</span>
                  <span style={{ color:"var(--text-muted)", marginLeft:"4px" }}>FCFA{p.period}</span>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:"12px", marginBottom:"32px" }}>
                  {p.perks.map(perk => (
                    <div key={perk} style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                      <CheckCircle size={16} style={{ color: p.popular ? "var(--violet-light)" : "#4ade80", flexShrink:0 }} />
                      <span style={{ fontSize:"0.9rem", color:"var(--text-secondary)" }}>{perk}</span>
                    </div>
                  ))}
                </div>
                <button onClick={onAuthOpen} className={`btn btn-lg ${p.popular ? "btn-primary" : "btn-outline"}`} style={{ width:"100%", justifyContent:"center" }}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsAndFAQ />

      {/* ===== CTA BAND ===== */}
      <section style={{ background:"linear-gradient(135deg, var(--violet-dark) 0%, #3d0e6b 50%, #6b0020 100%)", padding:"80px 0", textAlign:"center" }}>
        <div className="container">
          <h2 style={{ fontSize:"clamp(1.8rem, 4vw, 2.8rem)", marginBottom:"16px" }}>
            Prêt à commencer ton parcours ?
          </h2>
          <p style={{ color:"rgba(255,255,255,0.75)", marginBottom:"36px", fontSize:"1.05rem" }}>
            Rejoins des centaines d'apprenants qui font confiance à BRAVO'
          </p>
          <button onClick={onAuthOpen} className="btn btn-lg" style={{ background:"white", color:"var(--violet-dark)", fontWeight:700, gap:"10px" }}>
            Créer mon compte gratuitement <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
// Re-export updated Home with TestimonialsAndFAQ included below

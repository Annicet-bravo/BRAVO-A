import { Link } from "react-router-dom";
import { Target, Heart, Zap, Users, ArrowRight } from "lucide-react";
import BravoLogo from "../components/Logo";

const TEAM = [
  { name:"Directeur Technique", role:"Fondateur & Dev Full-Stack", emoji:"👨‍💻" },
  { name:"Formatrice Senior", role:"Bureautique & Maintenance", emoji:"👩‍🏫" },
  { name:"Responsable Commercial", role:"Ventes & Partenariats", emoji:"🤝" },
  { name:"Support Client", role:"Chat & Assistance", emoji:"🎧" },
];

const TIMELINE = [
  { year:"2023", event:"Création de BRAVO'", desc:"Naissance de l'idée — combler le manque de formation informatique accessible en Côte d'Ivoire." },
  { year:"2024", event:"Lancement plateforme", desc:"Mise en ligne avec les premières formations et la boutique en ligne." },
  { year:"2025", event:"500 utilisateurs", desc:"500 apprenants actifs, partenariats locaux, expansion dans d'autres villes." },
  { year:"2026", event:"App mobile", desc:"Application mobile BRAVO' pour apprendre n'importe où, même hors connexion." },
];

const About = () => (
  <div>
    {/* Hero */}
    <div style={{ background:"linear-gradient(160deg, #0d0718 0%, #1a0a2e 50%, #0d0718 100%)", padding:"80px 24px", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", width:"400px", height:"400px", background:"radial-gradient(circle, rgba(123,47,190,0.15) 0%, transparent 70%)", top:"-100px", right:"-50px", borderRadius:"50%", pointerEvents:"none" }} />
      <div className="container" style={{ maxWidth:"800px", textAlign:"center", position:"relative", zIndex:1 }}>
        <BravoLogo size={140} />
        <h1 style={{ fontSize:"clamp(2rem,5vw,3.2rem)", marginTop:"24px", marginBottom:"20px" }}>
          Notre mission : rendre l'informatique<br/>
          <span style={{ color:"var(--violet-light)" }}>accessible à tous</span>
        </h1>
        <p style={{ color:"var(--text-secondary)", fontSize:"1.1rem", lineHeight:"1.8", maxWidth:"600px", margin:"0 auto" }}>
          BRAVO' est née d'un constat simple : en Côte d'Ivoire, apprendre l'informatique est trop cher, trop compliqué, ou trop loin. On a tout changé.
        </p>
      </div>
    </div>

    {/* Values */}
    <section className="section">
      <div className="container">
        <div style={{ textAlign:"center", marginBottom:"52px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"14px" }}>Nos valeurs</span>
          <h2 className="section-title">Ce qui nous guide</h2>
        </div>
        <div className="grid-4">
          {[
            { icon:<Target size={28}/>, color:"var(--violet)", title:"Accessibilité", desc:"Des prix adaptés au marché ivoirien. Paiement Mobile Money. Contenu en français." },
            { icon:<Heart size={28}/>, color:"var(--red)", title:"Impact réel", desc:"Chaque cours est conçu pour déboucher sur un emploi, une activité, un projet concret." },
            { icon:<Zap size={28}/>, color:"#f59e0b", title:"Qualité", desc:"Formateurs certifiés, contenus actualisés, matériel soigneusement sélectionné." },
            { icon:<Users size={28}/>, color:"#0ea5e9", title:"Communauté", desc:"Un réseau d'apprenants et de professionnels qui s'entraident et grandissent ensemble." },
          ].map(v => (
            <div key={v.title} className="card" style={{ textAlign:"center" }}>
              <div style={{ width:"60px", height:"60px", borderRadius:"50%", background:`${v.color}18`, border:`2px solid ${v.color}44`, display:"flex", alignItems:"center", justifyContent:"center", color:v.color, margin:"0 auto 16px" }}>
                {v.icon}
              </div>
              <h3 style={{ marginBottom:"10px" }}>{v.title}</h3>
              <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.6" }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Story / Timeline */}
    <section className="section" style={{ background:"rgba(255,255,255,0.02)", borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)" }}>
      <div className="container" style={{ maxWidth:"800px" }}>
        <div style={{ textAlign:"center", marginBottom:"52px" }}>
          <span className="badge badge-red" style={{ marginBottom:"14px" }}>Notre parcours</span>
          <h2 className="section-title">De l'idée à la réalité</h2>
        </div>
        <div style={{ position:"relative" }}>
          <div style={{ position:"absolute", left:"32px", top:0, bottom:0, width:"2px", background:"linear-gradient(180deg, var(--violet), var(--red))", borderRadius:"1px" }} />
          {TIMELINE.map((t, i) => (
            <div key={t.year} style={{ display:"flex", gap:"24px", marginBottom:"36px", position:"relative" }}>
              <div style={{ width:"64px", height:"64px", borderRadius:"50%", background:"var(--bg-card2)", border:`2px solid ${i%2===0?"var(--violet)":"var(--red)"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, zIndex:1, fontFamily:"Syne, sans-serif", fontWeight:800, fontSize:"0.8rem", color:i%2===0?"var(--violet-light)":"#ff6b6b" }}>
                {t.year}
              </div>
              <div style={{ paddingTop:"12px" }}>
                <h3 style={{ fontSize:"1.05rem", marginBottom:"6px" }}>{t.event}</h3>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.6" }}>{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Team */}
    <section className="section">
      <div className="container">
        <div style={{ textAlign:"center", marginBottom:"52px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"14px" }}>L'équipe</span>
          <h2 className="section-title">Ceux qui font BRAVO'</h2>
        </div>
        <div className="grid-4">
          {TEAM.map(m => (
            <div key={m.name} className="card" style={{ textAlign:"center", gap:"16px", display:"flex", flexDirection:"column" }}>
              <div style={{ width:"72px", height:"72px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet-dark), var(--red-dark))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2rem", margin:"0 auto" }}>
                {m.emoji}
              </div>
              <div>
                <h3 style={{ fontSize:"0.95rem", marginBottom:"4px" }}>{m.name}</h3>
                <p style={{ color:"var(--violet-light)", fontSize:"0.8rem", fontWeight:600 }}>{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Stats band */}
    <div style={{ background:"linear-gradient(135deg, var(--violet-dark), #3d0e6b)", padding:"64px 24px" }}>
      <div className="container">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:"32px", textAlign:"center" }}>
          {[["500+","Apprenants"],["30+","Formations"],["200+","Produits vendus"],["98%","Satisfaction client"]].map(([n,l]) => (
            <div key={l}>
              <div style={{ fontSize:"2.4rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:"white", marginBottom:"6px" }}>{n}</div>
              <div style={{ color:"rgba(255,255,255,0.6)", fontSize:"0.9rem" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* CTA */}
    <section className="section" style={{ textAlign:"center" }}>
      <div className="container" style={{ maxWidth:"600px" }}>
        <h2 style={{ marginBottom:"16px" }}>Rejoignez l'aventure BRAVO'</h2>
        <p style={{ color:"var(--text-secondary)", marginBottom:"32px" }}>
          Que vous soyez étudiant, professionnel ou entreprise — il y a une place pour vous.
        </p>
        <div style={{ display:"flex", gap:"16px", justifyContent:"center", flexWrap:"wrap" }}>
          <Link to="/formations" className="btn btn-primary btn-lg" style={{ gap:"8px" }}>
            Voir les formations <ArrowRight size={17}/>
          </Link>
          <Link to="/contact" className="btn btn-ghost btn-lg">
            Nous contacter
          </Link>
        </div>
      </div>
    </section>
  </div>
);

export default About;

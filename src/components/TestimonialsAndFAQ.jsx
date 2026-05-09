import { useState } from "react";
import { Star, Quote, ChevronDown, ChevronUp } from "lucide-react";

const TESTIMONIALS = [
  { name:"Kofi Mensah", role:"Technicien informatique", city:"Abidjan", rating:5, text:"Grâce à BRAVO', j'ai pu me former en maintenance PC en 3 semaines. J'ai trouvé un emploi 2 mois après ! Les cours sont clairs et pratiques.", avatar:"K" },
  { name:"Aminata Diallo", role:"Secrétaire de direction", city:"Yamoussoukro", rating:5, text:"J'avais honte de ne pas maîtriser Excel. Aujourd'hui je fais des tableaux croisés dynamiques. L'abonnement vaut vraiment son prix.", avatar:"A" },
  { name:"Jean-Baptiste Kouamé", role:"Entrepreneur", city:"Abidjan", rating:5, text:"J'ai acheté un laptop reconditionnné via la boutique. Il tourne parfaitement, excellent rapport qualité/prix. Le support est réactif.", avatar:"J" },
  { name:"Fatou Traoré", role:"Étudiante en informatique", city:"Bouaké", rating:4, text:"Les cours de Python sont excellents pour débuter. J'aurais juste aimé plus d'exercices pratiques. Mais dans l'ensemble c'est très bien.", avatar:"F" },
  { name:"Eric Assi", role:"Gérant PME", city:"Abidjan", rating:5, text:"J'ai souscrit au forfait entreprise pour la maintenance de mes 8 postes. Plus de panique en cas de panne, ils interviennent le jour même.", avatar:"E" },
  { name:"Marie-Claire N'Guessan", role:"Comptable", city:"San-Pédro", rating:5, text:"La formation bureautique m'a permis d'être plus efficace au travail. J'ai obtenu mon certificat et mon employeur l'a apprécié.", avatar:"M" },
];

const FAQ_ITEMS = [
  { q:"Comment accéder aux cours après inscription ?", a:"Après votre inscription et la confirmation du paiement (sous 5 minutes), vos cours apparaissent directement dans votre espace Dashboard." },
  { q:"Les formations sont-elles en français ?", a:"Oui, tous nos cours sont en français ivoirien. Les formateurs parlent la même langue que vous." },
  { q:"Est-ce que je peux payer en plusieurs fois ?", a:"Pour la boutique, nous proposons un paiement en 2x pour les achats supérieurs à 50 000 FCFA. Contactez-nous pour les modalités." },
  { q:"Y a-t-il une application mobile ?", a:"L'application mobile BRAVO' est en cours de développement. En attendant, notre site est entièrement responsive et fonctionne bien sur mobile." },
  { q:"Quels sont les délais de livraison ?", a:"Pour Abidjan : 24–48h. Pour les autres villes de Côte d'Ivoire : 3–5 jours ouvrés. La livraison à domicile est disponible." },
  { q:"Puis-je devenir formateur sur BRAVO' ?", a:"Oui ! Si vous êtes expert en informatique et souhaitez partager vos connaissances, contactez-nous via le formulaire ou par WhatsApp." },
];

const TestimonialsAndFAQ = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <>
      {/* Testimonials */}
      <section className="section" style={{ background:"rgba(255,255,255,0.015)", borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)" }}>
        <div className="container">
          <div style={{ textAlign:"center", marginBottom:"52px" }}>
            <span className="badge badge-violet" style={{ marginBottom:"14px" }}>Témoignages</span>
            <h2 className="section-title">Ce que disent nos apprenants</h2>
            <p style={{ color:"var(--text-secondary)" }}>Des centaines de personnes ont transformé leur carrière grâce à BRAVO'</p>
          </div>

          {/* Grid */}
          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card" style={{ position:"relative" }}>
                <Quote size={28} style={{ color:"var(--violet)", opacity:0.3, position:"absolute", top:"20px", right:"20px" }} />
                {/* Stars */}
                <div style={{ display:"flex", gap:"3px", marginBottom:"14px" }}>
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} style={{ color:s<=t.rating?"#f59e0b":"rgba(255,255,255,0.15)" }} fill={s<=t.rating?"#f59e0b":"none"} />
                  ))}
                </div>
                {/* Text */}
                <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.7", marginBottom:"20px", fontStyle:"italic" }}>
                  "{t.text}"
                </p>
                {/* Author */}
                <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
                  <div style={{ width:"40px", height:"40px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet-dark), var(--red-dark))", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"white", flexShrink:0 }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p style={{ fontWeight:600, fontSize:"0.875rem" }}>{t.name}</p>
                    <p style={{ color:"var(--text-muted)", fontSize:"0.78rem" }}>{t.role} · {t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust indicators */}
          <div style={{ display:"flex", justifyContent:"center", gap:"32px", flexWrap:"wrap", marginTop:"48px" }}>
            {[["4.8/5","Note moyenne","⭐"],["500+","Apprenants actifs","👥"],["98%","Taux de satisfaction","✅"],["30j","Garantie satisfait","🛡️"]].map(([v,l,e]) => (
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontSize:"1.5rem", marginBottom:"4px" }}>{e}</div>
                <div style={{ fontFamily:"Syne, sans-serif", fontWeight:800, fontSize:"1.4rem", color:"var(--violet-light)" }}>{v}</div>
                <div style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container" style={{ maxWidth:"760px" }}>
          <div style={{ textAlign:"center", marginBottom:"52px" }}>
            <span className="badge badge-red" style={{ marginBottom:"14px" }}>FAQ</span>
            <h2 className="section-title">Questions fréquentes</h2>
            <p style={{ color:"var(--text-secondary)" }}>Tout ce que vous devez savoir avant de commencer.</p>
          </div>
          <div>
            {FAQ_ITEMS.map((f, i) => (
              <div key={i} style={{ borderBottom:"1px solid var(--border)", marginBottom:"4px" }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ display:"flex", justifyContent:"space-between", alignItems:"center", width:"100%", background: openFaq===i ? "rgba(123,47,190,0.06)" : "transparent", border:"none", cursor:"pointer", padding:"18px 20px", color:"white", textAlign:"left", fontFamily:"Syne, sans-serif", fontWeight:600, fontSize:"0.95rem", gap:"16px", borderRadius:"8px", transition:"background 0.2s" }}
                >
                  {f.q}
                  <span style={{ color:"var(--violet-light)", flexShrink:0 }}>
                    {openFaq === i ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
                  </span>
                </button>
                {openFaq === i && (
                  <div style={{ padding:"0 20px 18px", animation:"fadeInUp 0.2s ease" }}>
                    <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", lineHeight:"1.7" }}>{f.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default TestimonialsAndFAQ;

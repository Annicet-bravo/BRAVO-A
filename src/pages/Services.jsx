import { useState } from "react";
import { Wrench, Cpu, Wifi, Monitor, Phone, CheckCircle, ArrowRight, Star } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { CONTACTS } from "../utils/constants";
import { fmt, isValidPhone, isValidEmail } from "../utils/helpers";
import toast from "react-hot-toast";

const SERVICES = [
  {
    icon: <Wrench size={32}/>, color:"var(--violet)",
    title: "Dépannage & Réparation",
    desc: "Pannes matérielles, écran cassé, surchauffe, virus, BIOS. On répare tout.",
    price: "5 000 – 25 000 FCFA",
    delay: "24–48h",
    features: ["Diagnostic gratuit","Devis avant intervention","Garantie 30 jours","Pièces d'origine"],
  },
  {
    icon: <Cpu size={32}/>, color:"#0ea5e9",
    title: "Installation & Configuration",
    desc: "Installation Windows, drivers, logiciels, antivirus, paramétrage complet.",
    price: "3 000 – 15 000 FCFA",
    delay: "1–4h",
    features: ["Windows 10/11","Suite Office","Logiciels métier","Formation incluse"],
  },
  {
    icon: <Wifi size={32}/>, color:"#10b981",
    title: "Réseau & WiFi",
    desc: "Configuration box, routeurs, réseau d'entreprise, sécurisation WiFi.",
    price: "5 000 – 20 000 FCFA",
    delay: "2–6h",
    features: ["Box et routeurs","WiFi sécurisé","Réseau LAN","Serveur NAS"],
  },
  {
    icon: <Monitor size={32}/>, color:"#f59e0b",
    title: "Maintenance Préventive",
    desc: "Nettoyage, changement pâte thermique, mise à jour, optimisation.",
    price: "5 000 – 12 000 FCFA",
    delay: "2–3h",
    features: ["Nettoyage poussière","Optimisation démarrage","Sauvegardes","Rapport détaillé"],
  },
  {
    icon: <Phone size={32}/>, color:"#ec4899",
    title: "Formation Privée",
    desc: "Cours particuliers à domicile ou dans nos locaux. Initiation ou perfectionnement.",
    price: "10 000 – 25 000 FCFA",
    delay: "1–2h/séance",
    features: ["Niveau adapté","Bureau ou domicile","Attestation fournie","Suivi personnalisé"],
  },
  {
    icon: <Star size={32}/>, color:"var(--red)",
    title: "Forfait Entreprise",
    desc: "Contrat de maintenance mensuel pour PME. Support illimité, interventions prioritaires.",
    price: "50 000 – 200 000 FCFA/mois",
    delay: "Prioritaire",
    features: ["Interventions illimitées","Support téléphonique","Rapport mensuel","Tarif préférentiel boutique"],
  },
];

const Services = ({ onAuthOpen }) => {
  const { user } = useAuth();
  const [form, setForm] = useState({ nom:"", email:"", phone:"", service:"", message:"", urgence:"normal" });
  const [sending, setSending] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) return toast.error("Numéro de téléphone invalide");
    setSending(true);
    try {
      await addDoc(collection(db, "service_requests"), {
        ...form,
        userId: user?.uid || null,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      toast.success("Demande envoyée ! On vous contacte dans les 24h. 📞");
      setForm({ nom:"", email:"", phone:"", service:"", message:"", urgence:"normal" });
    } catch {
      toast.error("Erreur d'envoi. Réessayez.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ background:"linear-gradient(135deg, #0d0718, #1a0a2e)", padding:"72px 24px", textAlign:"center", borderBottom:"1px solid var(--border)" }}>
        <div className="container" style={{ maxWidth:"700px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"20px" }}>Services & Dépannage</span>
          <h1 style={{ fontSize:"clamp(2rem,5vw,3.2rem)", marginBottom:"16px" }}>
            Votre PC entre de<br/>
            <span style={{ color:"var(--violet-light)" }}>bonnes mains</span>
          </h1>
          <p style={{ color:"var(--text-secondary)", fontSize:"1.05rem", marginBottom:"36px", lineHeight:"1.7" }}>
            Réparation, configuration, formation à domicile ou en atelier à Abidjan.
            Devis gratuit, intervention rapide.
          </p>
          <div style={{ display:"flex", gap:"24px", justifyContent:"center", flexWrap:"wrap" }}>
            {[["⚡ Réponse rapide","Sous 2h"],["🔧 Diagnostic","Gratuit"],["✅ Garantie","30 jours"]].map(([t,v]) => (
              <div key={t} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Syne, sans-serif", fontWeight:700, fontSize:"1.1rem", color:"var(--violet-light)" }}>{t}</div>
                <div style={{ fontSize:"0.85rem", color:"var(--text-muted)" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services grid */}
      <section className="section">
        <div className="container">
          <div className="grid-3">
            {SERVICES.map((s) => (
              <div key={s.title} className="card" style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
                <div style={{ width:"60px", height:"60px", borderRadius:"14px", background:`${s.color}18`, border:`1px solid ${s.color}33`, display:"flex", alignItems:"center", justifyContent:"center", color:s.color }}>
                  {s.icon}
                </div>
                <div>
                  <h3 style={{ marginBottom:"8px" }}>{s.title}</h3>
                  <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.6" }}>{s.desc}</p>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:"7px" }}>
                  {s.features.map(f => (
                    <div key={f} style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:"0.85rem", color:"var(--text-secondary)" }}>
                      <CheckCircle size={13} style={{ color:s.color, flexShrink:0 }} />
                      {f}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:"auto", paddingTop:"12px", borderTop:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontWeight:700, fontFamily:"Syne, sans-serif", color:s.color, fontSize:"0.95rem" }}>{s.price}</div>
                    <div style={{ fontSize:"0.75rem", color:"var(--text-muted)" }}>⏱ {s.delay}</div>
                  </div>
                  <button
                    onClick={() => {
                      setForm(f => ({ ...f, service:s.title }));
                      document.getElementById("contact-form")?.scrollIntoView({ behavior:"smooth" });
                    }}
                    className="btn btn-sm btn-outline" style={{ gap:"6px" }}
                  >
                    Demander <ArrowRight size={13}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="glow-divider" />

      {/* Contact form */}
      <section className="section" id="contact-form">
        <div className="container" style={{ maxWidth:"680px" }}>
          <div style={{ textAlign:"center", marginBottom:"48px" }}>
            <span className="badge badge-red" style={{ marginBottom:"14px" }}>Demande d'intervention</span>
            <h2 className="section-title">Décrivez votre problème</h2>
            <p style={{ color:"var(--text-secondary)" }}>On vous rappelle sous 2h pour confirmer l'intervention.</p>
          </div>

          <form onSubmit={submit} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"36px", display:"flex", flexDirection:"column", gap:"20px" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" }}>
              <div className="form-group">
                <label className="form-label">Nom complet *</label>
                <input name="nom" className="form-input" value={form.nom} onChange={handle} placeholder="Jean Kouassi" required />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone *</label>
                <input name="phone" className="form-input" value={form.phone} onChange={handle} placeholder="07 XX XX XX XX" required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-input" value={form.email} onChange={handle} placeholder="jean@gmail.com" />
            </div>

            <div className="form-group">
              <label className="form-label">Type de service *</label>
              <select name="service" className="form-input" value={form.service} onChange={handle} required>
                <option value="">Choisir le service...</option>
                {SERVICES.map(s => <option key={s.title} value={s.title}>{s.title}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Urgence</label>
              <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
                {[["normal","Normal (24–48h)"],["urgent","Urgent (4–8h)"],["tres-urgent","Très urgent (1–2h)"]].map(([v,l]) => (
                  <label key={v} style={{ display:"flex", alignItems:"center", gap:"7px", padding:"8px 14px", borderRadius:"8px", border:`1.5px solid ${form.urgence===v?"var(--violet)":"var(--border)"}`, cursor:"pointer", fontSize:"0.875rem", background:form.urgence===v?"rgba(123,47,190,0.1)":"transparent" }}>
                    <input type="radio" name="urgence" value={v} checked={form.urgence===v} onChange={handle} style={{ accentColor:"var(--violet)" }} />
                    {l}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description du problème *</label>
              <textarea name="message" className="form-input" value={form.message} onChange={handle} rows={4} placeholder="Décrivez le problème en détail : marque, modèle, symptômes..." required style={{ resize:"vertical" }} />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={sending} style={{ justifyContent:"center" }}>
              {sending ? "Envoi en cours..." : "📞 Envoyer ma demande"}
            </button>

            <p style={{ textAlign:"center", fontSize:"0.8rem", color:"var(--text-muted)" }}>
              Ou appelez directement : <a href={`tel:${CONTACTS.phone}`} style={{ color:"var(--violet-light)", fontWeight:600 }}>{CONTACTS.phoneDisplay}</a>
              &nbsp;·&nbsp; <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer" style={{ color:"#25D366", fontWeight:600 }}>WhatsApp {CONTACTS.whatsappDisplay}</a>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Services;

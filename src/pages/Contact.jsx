import { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { isValidEmail, isValidPhone } from "../utils/helpers";
import { CONTACTS } from "../utils/constants";
import toast from "react-hot-toast";

const Contact = () => {
  const [form, setForm] = useState({ nom:"", email:"", phone:"", sujet:"", message:"" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.email && !isValidEmail(form.email)) return toast.error("Email invalide");
    setSending(true);
    try {
      await addDoc(collection(db, "contacts"), { ...form, status:"new", createdAt:serverTimestamp() });
      setSent(true);
      toast.success("Message envoyé ! On vous répond sous 24h. 🎉");
    } catch { toast.error("Erreur d'envoi. Réessayez."); }
    finally { setSending(false); }
  };

  const INFO = [
    { icon:<MapPin size={22}/>, color:"var(--violet)", title:"Adresse", lines:[CONTACTS.address, "Livraison & interventions à domicile"] },
    { icon:<Phone size={22}/>, color:"var(--red)", title:"Téléphone", lines:[CONTACTS.phoneDisplay], href:`tel:${CONTACTS.phone}` },
    { icon:<MessageCircle size={22}/>, color:"#25D366", title:"WhatsApp", lines:[CONTACTS.whatsappDisplay, "Réponse rapide 7j/7"], href:CONTACTS.whatsappLink },
    { icon:<Mail size={22}/>, color:"#0ea5e9", title:"Email", lines:[CONTACTS.email, CONTACTS.emailSupport], href:`mailto:${CONTACTS.email}` },
    { icon:<Clock size={22}/>, color:"#f59e0b", title:"Horaires", lines:["Lun–Ven : 8h – 18h", "Sam : 9h – 14h"] },
  ];

  return (
    <div>
      <div style={{ background:"linear-gradient(135deg, #0d0718, #1a0040)", padding:"72px 24px", textAlign:"center", borderBottom:"1px solid var(--border)" }}>
        <div className="container" style={{ maxWidth:"600px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"16px" }}>Contact</span>
          <h1 style={{ fontSize:"clamp(2rem,5vw,3rem)", marginBottom:"16px" }}>
            On est là pour<br/><span style={{ color:"var(--violet-light)" }}>vous aider</span>
          </h1>
          <p style={{ color:"var(--text-secondary)", fontSize:"1.05rem" }}>
            Question, devis, partenariat ? Réponse garantie sous 24h.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1.5fr", gap:"48px", alignItems:"start" }}>
            {/* Left */}
            <div>
              <div style={{ display:"flex", flexDirection:"column", gap:"18px", marginBottom:"32px" }}>
                {INFO.map((c,i) => (
                  <div key={i} style={{ display:"flex", gap:"16px", alignItems:"flex-start" }}>
                    <div style={{ width:"46px", height:"46px", borderRadius:"12px", background:`${c.color}18`, border:`1px solid ${c.color}33`, display:"flex", alignItems:"center", justifyContent:"center", color:c.color, flexShrink:0 }}>
                      {c.icon}
                    </div>
                    <div>
                      <h4 style={{ fontSize:"0.875rem", marginBottom:"4px" }}>{c.title}</h4>
                      {c.lines.map(l => (
                        c.href
                          ? <a key={l} href={c.href} target={c.href.startsWith("http")?"_blank":"_self"} rel="noreferrer" style={{ display:"block", color:"var(--text-secondary)", textDecoration:"none", fontSize:"0.875rem" }}>{l}</a>
                          : <p key={l} style={{ color:"var(--text-secondary)", fontSize:"0.875rem" }}>{l}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp CTA */}
              <a href={CONTACTS.whatsappMsgLink()} target="_blank" rel="noreferrer" className="btn" style={{ width:"100%", justifyContent:"center", background:"rgba(37,211,102,0.12)", border:"1px solid rgba(37,211,102,0.3)", color:"#25D366", gap:"10px", fontWeight:700 }}>
                <MessageCircle size={18}/> Écrire sur WhatsApp
              </a>

              {/* Call CTA */}
              <a href={`tel:${CONTACTS.phone}`} className="btn btn-ghost" style={{ width:"100%", justifyContent:"center", marginTop:"10px", gap:"8px" }}>
                <Phone size={16}/> Appeler {CONTACTS.phoneDisplay}
              </a>
            </div>

            {/* Right — form */}
            <div>
              {sent ? (
                <div style={{ textAlign:"center", padding:"60px 32px", background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
                  <div style={{ fontSize:"4rem", marginBottom:"20px" }}>✅</div>
                  <h2 style={{ marginBottom:"12px" }}>Message envoyé !</h2>
                  <p style={{ color:"var(--text-secondary)", marginBottom:"24px" }}>On vous répond dans les 24h. Vous pouvez aussi nous contacter directement sur WhatsApp.</p>
                  <div style={{ display:"flex", gap:"12px", justifyContent:"center", flexWrap:"wrap" }}>
                    <button onClick={() => setSent(false)} className="btn btn-outline">Nouveau message</button>
                    <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-primary">WhatsApp →</a>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"36px", display:"flex", flexDirection:"column", gap:"18px" }}>
                  <h3>Envoyez-nous un message</h3>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px" }}>
                    <div className="form-group">
                      <label className="form-label">Nom complet *</label>
                      <input name="nom" className="form-input" value={form.nom} onChange={handle} placeholder="Jean Kouassi" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Téléphone *</label>
                      <input name="phone" className="form-input" value={form.phone} onChange={handle} placeholder="+225 07 XX XX XX" required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" name="email" className="form-input" value={form.email} onChange={handle} placeholder="jean@gmail.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sujet *</label>
                    <select name="sujet" className="form-input" value={form.sujet} onChange={handle} required>
                      <option value="">Choisir un sujet...</option>
                      <option value="formation">Question sur une formation</option>
                      <option value="boutique">Question sur la boutique</option>
                      <option value="depannage">Demande de dépannage</option>
                      <option value="abonnement">Abonnement / Paiement</option>
                      <option value="publicite">Publicité / Partenariat</option>
                      <option value="parrainage">Programme de parrainage</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <textarea name="message" className="form-input" value={form.message} onChange={handle} rows={5} placeholder="Décrivez votre demande..." required style={{ resize:"vertical" }} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg" disabled={sending} style={{ justifyContent:"center", gap:"10px" }}>
                    <Send size={17}/> {sending ? "Envoi en cours..." : "Envoyer le message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;

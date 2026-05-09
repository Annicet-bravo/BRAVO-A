import { Link } from "react-router-dom";
import { Share2, Send, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import BravoLogo from "./Logo";
import { CONTACTS } from "../utils/constants";

const Footer = () => (
  <footer style={{ background:"var(--bg-card)", borderTop:"1px solid var(--border)", marginTop:"auto" }}>
    <div className="container" style={{ padding:"60px 24px 32px" }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px,1fr))", gap:"40px", marginBottom:"48px" }}>

        {/* Brand */}
        <div>
          <BravoLogo size={110} />
          <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginTop:"16px", lineHeight:"1.7" }}>
            La plateforme ivoirienne pour apprendre l'informatique et s'équiper facilement.
          </p>
          <div style={{ display:"flex", gap:"12px", marginTop:"20px" }}>
            <a href={CONTACTS.facebook} target="_blank" rel="noreferrer"
              style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"38px", height:"38px", borderRadius:"8px", background:"rgba(123,47,190,0.15)", border:"1px solid var(--border)", color:"var(--violet-light)", textDecoration:"none" }}>
              <Share2 size={17}/>
            </a>
            <a href={CONTACTS.whatsappLink} target="_blank" rel="noreferrer"
              style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"38px", height:"38px", borderRadius:"8px", background:"rgba(37,211,102,0.12)", border:"1px solid rgba(37,211,102,0.25)", color:"#25D366", textDecoration:"none" }}>
              <MessageCircle size={17}/>
            </a>
            <a href={`mailto:${CONTACTS.email}`}
              style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"38px", height:"38px", borderRadius:"8px", background:"rgba(204,17,17,0.12)", border:"1px solid rgba(204,17,17,0.2)", color:"#ff6b6b", textDecoration:"none" }}>
              <Mail size={17}/>
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 style={{ fontSize:"0.8rem", letterSpacing:"0.1em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:"20px", fontFamily:"Syne, sans-serif" }}>Navigation</h4>
          {[["Accueil","/"],["Formations","/formations"],["Abonnements","/abonnement"],["Boutique","/boutique"],["Services","/services"],["Chat","/chat"],["Parrainage 🎁","/parrainage"]].map(([l,h]) => (
            <Link key={h} to={h} style={{ display:"block", color:"var(--text-secondary)", textDecoration:"none", marginBottom:"10px", fontSize:"0.875rem", transition:"color 0.2s" }}
              onMouseEnter={e => e.target.style.color="var(--violet-light)"}
              onMouseLeave={e => e.target.style.color="var(--text-secondary)"}
            >{l}</Link>
          ))}
        </div>

        {/* Services */}
        <div>
          <h4 style={{ fontSize:"0.8rem", letterSpacing:"0.1em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:"20px", fontFamily:"Syne, sans-serif" }}>Services</h4>
          {["Maintenance informatique","Formation privée","Réparation PC","Installation logiciels","Réseaux & WiFi","Forfait Entreprise"].map(s => (
            <p key={s} style={{ color:"var(--text-secondary)", marginBottom:"10px", fontSize:"0.875rem" }}>{s}</p>
          ))}
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ fontSize:"0.8rem", letterSpacing:"0.1em", textTransform:"uppercase", color:"var(--text-muted)", marginBottom:"20px", fontFamily:"Syne, sans-serif" }}>Contact</h4>
          {[
            { icon:<MapPin size={14}/>, text: CONTACTS.address },
            { icon:<Phone size={14}/>, text: CONTACTS.phoneDisplay, href:`tel:${CONTACTS.phone}` },
            { icon:<MessageCircle size={14}/>, text:`WhatsApp: ${CONTACTS.whatsappDisplay}`, href:CONTACTS.whatsappLink },
            { icon:<Mail size={14}/>, text: CONTACTS.email, href:`mailto:${CONTACTS.email}` },
          ].map((c,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"12px", fontSize:"0.875rem" }}>
              <span style={{ color:"var(--violet-light)", flexShrink:0 }}>{c.icon}</span>
              {c.href
                ? <a href={c.href} target={c.href.startsWith("http")?"_blank":"_self"} rel="noreferrer" style={{ color:"var(--text-secondary)", textDecoration:"none" }}>{c.text}</a>
                : <span style={{ color:"var(--text-secondary)" }}>{c.text}</span>
              }
            </div>
          ))}

          {/* WhatsApp CTA */}
          <a href={CONTACTS.whatsappMsgLink()} target="_blank" rel="noreferrer"
            style={{ display:"inline-flex", alignItems:"center", gap:"8px", marginTop:"12px", padding:"9px 16px", borderRadius:"8px", background:"rgba(37,211,102,0.12)", border:"1px solid rgba(37,211,102,0.25)", color:"#25D366", textDecoration:"none", fontSize:"0.85rem", fontWeight:600 }}>
            <MessageCircle size={15}/> Écrire sur WhatsApp
          </a>

          {/* Payment methods */}
          <div style={{ marginTop:"20px" }}>
            <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", marginBottom:"10px" }}>Paiements acceptés</p>
            <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
              {["🟠 Orange Money","🟡 MTN MoMo","🔵 Wave"].map(p => (
                <span key={p} style={{ padding:"4px 10px", borderRadius:"6px", background:"rgba(255,255,255,0.06)", border:"1px solid var(--border)", fontSize:"0.75rem", color:"var(--text-secondary)" }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="glow-divider" />
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"12px", paddingTop:"24px" }}>
        <p style={{ color:"var(--text-muted)", fontSize:"0.82rem" }}>
          © 2025 BRAVO'. Tous droits réservés.
        </p>
        <div style={{ display:"flex", gap:"20px" }}>
          <Link to="/a-propos" style={{ color:"var(--text-muted)", fontSize:"0.82rem", textDecoration:"none" }}>À propos</Link>
          <Link to="/contact" style={{ color:"var(--text-muted)", fontSize:"0.82rem", textDecoration:"none" }}>Contact</Link>
          <span style={{ color:"var(--text-muted)", fontSize:"0.82rem", cursor:"pointer" }}>CGU</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;

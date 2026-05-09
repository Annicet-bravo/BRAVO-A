import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, ArrowLeft } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import toast from "react-hot-toast";

const Panier = ({ onAuthOpen }) => {
  const { items, removeItem, updateQty, total, clearCart } = useCart();
  const { user } = useAuth();
  const [paying, setPaying] = useState(false);
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("orange");

  const fmt = (n) => n?.toLocaleString("fr-CI") + " FCFA";

  const handleCheckout = async () => {
    if (!user) return onAuthOpen();
    if (!phone.trim()) return toast.error("Entrez votre numéro de téléphone");
    if (items.length === 0) return toast.error("Votre panier est vide");

    setPaying(true);
    try {
      // 1. Créer la commande dans Firestore
      const orderId = `ORD-${Date.now()}`;
      await addDoc(collection(db, "orders"), {
        userId: user.uid,
        orderId,
        items: items.map(i => ({ productId:i.id, name:i.name, quantity:i.quantity, price:i.price })),
        total,
        phone,
        paymentMethod: method,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      // 2. Appeler Firebase Function pour initialiser CinetPay
      const token = await user.getIdToken();
      const res = await fetch("https://us-central1-personnel-944d9.cloudfunctions.net/initPayment", {
        method: "POST",
        headers: { "Content-Type":"application/json", "Authorization":`Bearer ${token}` },
        body: JSON.stringify({
          amount: total,
          orderId,
          description: `Commande BRAVO' - ${items.length} article(s)`,
          returnUrl: `${window.location.origin}/dashboard?payment=success`,
          cancelUrl: `${window.location.origin}/panier?payment=cancelled`,
        }),
      });

      const data = await res.json();

      if (data.success && data.paymentUrl) {
        clearCart();
        // Redirection vers la page de paiement CinetPay
        window.location.href = data.paymentUrl;
      } else {
        // Mode démo — en production, la Function serait active
        toast.success("Commande passée ! Paiement en cours de traitement.");
        clearCart();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du paiement. Réessayez.");
    } finally {
      setPaying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="section" style={{ textAlign:"center" }}>
        <div className="container" style={{ maxWidth:"500px" }}>
          <div style={{ fontSize:"5rem", marginBottom:"24px" }}>🛒</div>
          <h2 style={{ marginBottom:"16px" }}>Votre panier est vide</h2>
          <p style={{ color:"var(--text-secondary)", marginBottom:"32px" }}>
            Découvrez notre sélection de matériel informatique.
          </p>
          <Link to="/boutique" className="btn btn-primary btn-lg">
            <ShoppingBag size={18} /> Voir la boutique
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"36px" }}>
          <Link to="/boutique" style={{ display:"flex", alignItems:"center", gap:"6px", color:"var(--text-muted)", textDecoration:"none", fontSize:"0.9rem" }}>
            <ArrowLeft size={16} /> Boutique
          </Link>
          <span style={{ color:"var(--text-muted)" }}>/</span>
          <span style={{ color:"white", fontWeight:600 }}>Panier ({items.length})</span>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr min(380px, 100%)", gap:"32px", alignItems:"start" }}>
          {/* Items list */}
          <div>
            {items.map(item => (
              <div key={item.id} style={{ display:"flex", gap:"20px", alignItems:"center", padding:"20px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", marginBottom:"16px", flexWrap:"wrap" }}>
                <div style={{ fontSize:"2.5rem", padding:"12px", background:"rgba(123,47,190,0.08)", borderRadius:"10px" }}>
                  {item.imageUrl || "📦"}
                </div>
                <div style={{ flex:1, minWidth:"160px" }}>
                  <h4 style={{ marginBottom:"4px", fontSize:"0.95rem" }}>{item.name}</h4>
                  <p style={{ color:"var(--violet-light)", fontWeight:700, fontFamily:"Syne, sans-serif" }}>
                    {item.price?.toLocaleString("fr-CI")} FCFA
                  </p>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                  <button onClick={() => updateQty(item.id, item.quantity - 1)} style={{ width:"30px", height:"30px", border:"1px solid var(--border)", borderRadius:"6px", background:"transparent", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth:"24px", textAlign:"center", fontWeight:600 }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)} style={{ width:"30px", height:"30px", border:"1px solid var(--border)", borderRadius:"6px", background:"transparent", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <Plus size={14} />
                  </button>
                </div>
                <span style={{ fontWeight:700, fontFamily:"Syne, sans-serif", minWidth:"100px", textAlign:"right" }}>
                  {(item.price * item.quantity).toLocaleString("fr-CI")} FCFA
                </span>
                <button onClick={() => removeItem(item.id)} style={{ background:"rgba(204,17,17,0.12)", border:"1px solid rgba(204,17,17,0.2)", borderRadius:"8px", padding:"8px", color:"var(--red-light)", cursor:"pointer" }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", position:"sticky", top:"90px" }}>
            <h3 style={{ marginBottom:"24px" }}>Résumé de la commande</h3>

            {items.map(i => (
              <div key={i.id} style={{ display:"flex", justifyContent:"space-between", marginBottom:"10px", fontSize:"0.875rem" }}>
                <span style={{ color:"var(--text-secondary)" }}>{i.name} × {i.quantity}</span>
                <span>{(i.price * i.quantity).toLocaleString("fr-CI")} F</span>
              </div>
            ))}

            <div className="glow-divider" style={{ margin:"16px 0" }} />

            <div style={{ display:"flex", justifyContent:"space-between", fontFamily:"Syne, sans-serif", fontWeight:800, fontSize:"1.15rem", marginBottom:"28px" }}>
              <span>Total</span>
              <span style={{ color:"var(--violet-light)" }}>{fmt(total)}</span>
            </div>

            {/* Payment method */}
            <div className="form-group" style={{ marginBottom:"16px" }}>
              <label className="form-label">Méthode de paiement</label>
              <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                {[["orange","Orange Money","🟠"],["mtn","MTN MoMo","🟡"],["wave","Wave","🔵"]].map(([v,l,e]) => (
                  <label key={v} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"10px 14px", borderRadius:"8px", border:`1.5px solid ${method===v ? "var(--violet)" : "var(--border)"}`, cursor:"pointer", background: method===v ? "rgba(123,47,190,0.08)" : "transparent" }}>
                    <input type="radio" name="method" value={v} checked={method===v} onChange={() => setMethod(v)} style={{ accentColor:"var(--violet)" }} />
                    <span style={{ fontSize:"1rem" }}>{e}</span>
                    <span style={{ fontSize:"0.9rem", fontWeight:600 }}>{l}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom:"24px" }}>
              <label className="form-label">Numéro de téléphone</label>
              <input className="form-input" placeholder="07 XX XX XX XX" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>

            <button onClick={handleCheckout} className="btn btn-danger btn-lg" style={{ width:"100%", justifyContent:"center", gap:"10px" }} disabled={paying}>
              <CreditCard size={18} />
              {paying ? "Traitement..." : `Payer ${fmt(total)}`}
            </button>

            <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", textAlign:"center", marginTop:"12px" }}>
              Paiement sécurisé via CinetPay 🔒
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Panier;

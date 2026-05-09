import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useCart } from "../contexts/CartContext";
import { ShoppingCart, Star, Package, Search } from "lucide-react";
import toast from "react-hot-toast";

const DEMO_PRODUCTS = [
  { id:"p1", name:"Laptop HP ProBook 450", price:185000, oldPrice:210000, description:"Intel Core i5, 8GB RAM, 256GB SSD. Idéal pour le bureau et les études.", imageUrl:"💻", stock:5, category:"ordinateurs", rating:4.5, reviews:23 },
  { id:"p2", name:"Imprimante Epson L3150", price:95000, oldPrice:null, description:"Imprimante multifonction WiFi. Impression, scan et copie.", imageUrl:"🖨️", stock:8, category:"imprimantes", rating:4.2, reviews:14 },
  { id:"p3", name:"Souris Logitech M185", price:8500, oldPrice:12000, description:"Souris sans fil 2.4GHz. Autonomie 12 mois.", imageUrl:"🖱️", stock:20, category:"accessoires", rating:4.7, reviews:45 },
  { id:"p4", name:"Clé USB 32GB SanDisk", price:4500, oldPrice:null, description:"USB 3.0, transfert ultra-rapide jusqu'à 100MB/s.", imageUrl:"💾", stock:30, category:"accessoires", rating:4.8, reviews:67 },
  { id:"p5", name:"Disque Dur Externe 1TB", price:35000, oldPrice:42000, description:"Seagate 1To, USB 3.0. Portable et compact.", imageUrl:"🗄️", stock:12, category:"stockage", rating:4.3, reviews:19 },
  { id:"p6", name:"Samsung Galaxy A14", price:115000, oldPrice:130000, description:"6.6\" FHD+, 4GB RAM, 128GB, Batterie 5000mAh.", imageUrl:"📱", stock:6, category:"telephones", rating:4.1, reviews:31 },
  { id:"p7", name:"Casque Bluetooth JBL", price:22000, oldPrice:null, description:"Son premium, 40h d'autonomie, micro intégré.", imageUrl:"🎧", stock:15, category:"accessoires", rating:4.6, reviews:28 },
  { id:"p8", name:"Écran 21.5\" LG", price:78000, oldPrice:89000, description:"Full HD IPS, anti-éblouissement, Eye Care.", imageUrl:"🖥️", stock:4, category:"ecrans", rating:4.4, reviews:11 },
];

const CATS = ["Tous","ordinateurs","telephones","imprimantes","accessoires","stockage","ecrans"];

const Boutique = () => {
  const { addItem } = useCart();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [filtered, setFiltered] = useState(DEMO_PRODUCTS);
  const [cat, setCat] = useState("Tous");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "products"));
        if (!snap.empty) {
          const data = snap.docs.map(d => ({ id:d.id, ...d.data() }));
          setProducts(data); setFiltered(data);
        }
      } catch {}
    };
    load();
  }, []);

  useEffect(() => {
    let f = products;
    if (cat !== "Tous") f = f.filter(p => p.category === cat);
    if (search) f = f.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(f);
  }, [cat, search, products]);

  const handleAdd = (p) => {
    if (p.stock <= 0) return toast.error("Produit en rupture de stock");
    addItem(p);
    toast.success(`"${p.name}" ajouté au panier`);
  };

  const fmt = (n) => n?.toLocaleString("fr-CI") + " FCFA";

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom:"48px" }}>
          <span className="badge badge-red" style={{ marginBottom:"12px" }}>Boutique</span>
          <h1 className="section-title">Matériel informatique</h1>
          <p className="section-sub">Ordinateurs, téléphones, accessoires — qualité garantie aux meilleurs prix d'Abidjan.</p>
        </div>

        {/* Filters */}
        <div style={{ display:"flex", gap:"16px", flexWrap:"wrap", marginBottom:"40px" }}>
          <div style={{ position:"relative", flex:"1 1 260px" }}>
            <Search size={16} style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)" }} />
            <input className="form-input" style={{ paddingLeft:"42px" }} placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)} className="btn btn-sm" style={{
                background: cat===c ? "var(--red)" : "transparent",
                border: cat===c ? "none" : "1px solid var(--border)",
                color: cat===c ? "white" : "var(--text-secondary)",
                textTransform:"capitalize",
              }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid-4">
          {filtered.map(p => (
            <div key={p.id} className="card" style={{ display:"flex", flexDirection:"column", gap:"14px", padding:"20px" }}>
              {/* Image */}
              <div style={{ fontSize:"3.5rem", textAlign:"center", padding:"20px", background:"rgba(204,17,17,0.06)", borderRadius:"10px", position:"relative" }}>
                {p.imageUrl}
                {p.oldPrice && (
                  <span style={{ position:"absolute", top:"10px", right:"10px", background:"var(--red)", color:"white", fontSize:"0.7rem", fontWeight:700, padding:"3px 8px", borderRadius:"50px" }}>
                    -{Math.round((1 - p.price/p.oldPrice)*100)}%
                  </span>
                )}
              </div>

              {/* Info */}
              <div>
                <p style={{ fontSize:"0.75rem", color:"var(--text-muted)", textTransform:"capitalize", marginBottom:"4px" }}>{p.category}</p>
                <h3 style={{ fontSize:"0.95rem", marginBottom:"6px", lineHeight:"1.3" }}>{p.name}</h3>
                <p style={{ fontSize:"0.8rem", color:"var(--text-secondary)", lineHeight:"1.5" }}>{p.description}</p>
              </div>

              {/* Rating */}
              {p.rating && (
                <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                  <div style={{ display:"flex", gap:"2px", color:"#f59e0b" }}>
                    {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s<=Math.round(p.rating)?"#f59e0b":"transparent"} />)}
                  </div>
                  <span style={{ fontSize:"0.78rem", color:"var(--text-muted)" }}>({p.reviews})</span>
                </div>
              )}

              {/* Price */}
              <div style={{ marginTop:"auto" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
                  <span style={{ fontSize:"1.15rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:"white" }}>{fmt(p.price)}</span>
                  {p.oldPrice && <span style={{ fontSize:"0.85rem", color:"var(--text-muted)", textDecoration:"line-through" }}>{fmt(p.oldPrice)}</span>}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:"6px", marginTop:"4px" }}>
                  <Package size={12} style={{ color: p.stock > 0 ? "#4ade80" : "var(--red)" }} />
                  <span style={{ fontSize:"0.75rem", color: p.stock > 0 ? "#4ade80" : "var(--red)" }}>
                    {p.stock > 0 ? `${p.stock} en stock` : "Rupture de stock"}
                  </span>
                </div>
              </div>

              <button onClick={() => handleAdd(p)} className="btn btn-danger" style={{ justifyContent:"center", gap:"8px" }} disabled={p.stock <= 0}>
                <ShoppingCart size={15} /> Ajouter
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Boutique;

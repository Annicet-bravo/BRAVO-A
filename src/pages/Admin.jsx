import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Plus, Edit, Trash2, Users, BookOpen, ShoppingBag, BarChart2, X, TrendingUp, DollarSign, Package, Bell, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import { fmt, fmtDate } from "../utils/helpers";

const MiniBar = ({ data, color }) => {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display:"flex", gap:"3px", alignItems:"flex-end", height:"48px" }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex:1, background:color, borderRadius:"3px 3px 0 0", height:`${(v/max)*100}%`, opacity:0.5+i*0.07 }} />
      ))}
    </div>
  );
};

const Admin = () => {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [serviceReqs, setServiceReqs] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [form, setForm] = useState({});
  const [imgFile, setImgFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notifForm, setNotifForm] = useState({ title:"", message:"", type:"info" });
  const [sendingNotif, setSendingNotif] = useState(false);

  if (!user || !isAdmin) return <Navigate to="/" replace />;

  const load = async () => {
    const safe = async (name) => {
      try { const s = await getDocs(query(collection(db, name), orderBy("createdAt","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
      catch { return []; }
    };
    const [u,c,p,o,sr,ct] = await Promise.all(["users","courses","products","orders","service_requests","contacts"].map(safe));
    setUsers(u); setCourses(c); setProducts(p); setOrders(o); setServiceReqs(sr); setContacts(ct);
  };

  useEffect(() => { load(); }, []);

  const totalRevenue = orders.filter(o=>["paid","delivered"].includes(o.status)).reduce((s,o)=>s+(o.total||0),0);
  const pendingOrders = orders.filter(o=>o.status==="pending").length;

  const TABS = [
    { id:"dashboard", icon:<BarChart2 size={15}/>, label:"Dashboard" },
    { id:"users", icon:<Users size={15}/>, label:"Utilisateurs", badge:users.length },
    { id:"courses", icon:<BookOpen size={15}/>, label:"Formations", badge:courses.length },
    { id:"products", icon:<ShoppingBag size={15}/>, label:"Produits", badge:products.length },
    { id:"orders", icon:<Package size={15}/>, label:"Commandes", badge:pendingOrders||null },
    { id:"services", icon:<MessageSquare size={15}/>, label:"Services", badge:serviceReqs.filter(r=>r.status==="pending").length||null },
    { id:"contacts", icon:<MessageSquare size={15}/>, label:"Contacts", badge:contacts.filter(c=>c.status==="new").length||null },
    { id:"notifs", icon:<Bell size={15}/>, label:"Notifications" },
  ];

  const hf = (e) => setForm({...form,[e.target.name]:e.target.value});

  const saveCourse = async () => {
    if (!form.title) return toast.error("Titre requis");
    setSaving(true);
    try {
      const d = { title:form.title, description:form.description||"", level:form.level||"beginner", category:form.category||"", duration:form.duration||"", contentUrl:form.contentUrl||"", createdAt:serverTimestamp() };
      form.id ? await updateDoc(doc(db,"courses",form.id),d) : await addDoc(collection(db,"courses"),d);
      toast.success("Cours sauvegardé !"); setShowModal(null); setForm({}); load();
    } catch(e) { toast.error(e.message); } finally { setSaving(false); }
  };

  const saveProduct = async () => {
    if (!form.name || !form.price) return toast.error("Nom et prix requis");
    setSaving(true);
    try {
      let imageUrl = form.imageUrl || "";
      if (imgFile) { const r = ref(storage,`products/${Date.now()}_${imgFile.name}`); await uploadBytes(r,imgFile); imageUrl = await getDownloadURL(r); }
      const d = { name:form.name, description:form.description||"", price:Number(form.price), oldPrice:form.oldPrice?Number(form.oldPrice):null, stock:Number(form.stock||0), category:form.category||"", imageUrl, createdAt:serverTimestamp() };
      form.id ? await updateDoc(doc(db,"products",form.id),d) : await addDoc(collection(db,"products"),d);
      toast.success("Produit sauvegardé !"); setShowModal(null); setForm({}); setImgFile(null); load();
    } catch(e) { toast.error(e.message); } finally { setSaving(false); }
  };

  const del = async (col, id) => { if (!window.confirm("Supprimer ?")) return; try { await deleteDoc(doc(db,col,id)); toast.success("Supprimé !"); load(); } catch { toast.error("Erreur"); } };
  const blockU = async (uid, status) => { try { await updateDoc(doc(db,"users",uid),{status:status==="active"?"blocked":"active"}); toast.success("Statut modifié !"); load(); } catch { toast.error("Erreur"); } };
  const setStatus = async (col, id, status) => { try { await updateDoc(doc(db,col,id),{status}); toast.success("Mis à jour !"); load(); } catch { toast.error("Erreur"); } };

  const broadcastNotif = async () => {
    if (!notifForm.title || !notifForm.message) return toast.error("Titre et message requis");
    setSendingNotif(true);
    try {
      await Promise.all(users.filter(u=>u.status!=="blocked").map(u => addDoc(collection(db,"notifications"),{ userId:u.uid||u.id, ...notifForm, read:false, createdAt:serverTimestamp() })));
      toast.success(`Envoyé à ${users.length} utilisateurs !`); setNotifForm({title:"",message:"",type:"info"});
    } catch { toast.error("Erreur"); } finally { setSendingNotif(false); }
  };

  const sideStyle = (id) => ({ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 16px", width:"100%", border:"none", cursor:"pointer", borderLeft:`3px solid ${tab===id?"var(--violet)":"transparent"}`, background:tab===id?"rgba(123,47,190,0.1)":"transparent", color:tab===id?"var(--violet-light)":"var(--text-secondary)", fontFamily:"DM Sans, sans-serif", fontSize:"0.875rem", fontWeight:600, transition:"all 0.15s" });

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom:"28px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"12px" }}>
          <div><span className="badge badge-yellow" style={{ marginBottom:"8px" }}>Administration</span><h1 style={{ fontSize:"1.7rem" }}>Tableau de bord BRAVO'</h1></div>
          <button onClick={load} className="btn btn-ghost btn-sm">🔄 Actualiser</button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"210px 1fr", gap:"24px", alignItems:"start" }}>
          <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", overflow:"hidden", position:"sticky", top:"90px" }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={sideStyle(t.id)}>
                <span style={{ display:"flex", alignItems:"center", gap:"9px" }}>{t.icon}{t.label}</span>
                {t.badge > 0 && <span style={{ background:"var(--red)", color:"white", borderRadius:"50px", fontSize:"0.68rem", padding:"1px 7px", fontWeight:700 }}>{t.badge}</span>}
              </button>
            ))}
          </div>
          <div>
            {tab === "dashboard" && (
              <div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"16px", marginBottom:"24px" }}>
                  {[
                    { label:"Revenus totaux", val:fmt(totalRevenue), icon:<DollarSign size={20}/>, color:"#4ade80" },
                    { label:"Utilisateurs", val:users.filter(u=>u.status!=="blocked").length, icon:<Users size={20}/>, color:"var(--violet-light)" },
                    { label:"Commandes en attente", val:pendingOrders, icon:<Package size={20}/>, color:"#f59e0b" },
                    { label:"Produits en stock", val:products.reduce((s,p)=>s+(p.stock||0),0), icon:<ShoppingBag size={20}/>, color:"#0ea5e9" },
                  ].map(s => (
                    <div key={s.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"20px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"12px" }}>
                        <div style={{ width:"40px", height:"40px", borderRadius:"9px", background:`${s.color}18`, display:"flex", alignItems:"center", justifyContent:"center", color:s.color }}>{s.icon}</div>
                        <TrendingUp size={14} style={{ color:"#4ade80" }}/>
                      </div>
                      <div style={{ fontSize:"1.5rem", fontWeight:800, fontFamily:"Syne, sans-serif", color:s.color }}>{s.val}</div>
                      <div style={{ fontSize:"0.78rem", color:"var(--text-muted)", marginTop:"3px" }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"24px" }}>
                  {[
                    { label:"Commandes / 7j", data:[12,18,9,24,16,22,19], color:"var(--violet)" },
                    { label:"Revenus / 7j (k FCFA)", data:[45,82,34,110,65,95,78], color:"#4ade80" },
                  ].map(c => (
                    <div key={c.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"20px" }}>
                      <p style={{ fontSize:"0.85rem", fontWeight:600, marginBottom:"16px", color:"var(--text-secondary)" }}>{c.label}</p>
                      <MiniBar data={c.data} color={c.color} />
                      <div style={{ display:"flex", justifyContent:"space-between", marginTop:"6px" }}>
                        {["L","M","M","J","V","S","D"].map(d => <span key={d+Math.random()} style={{ fontSize:"0.68rem", color:"var(--text-muted)", flex:1, textAlign:"center" }}>{d}</span>)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3 style={{ marginBottom:"16px" }}>Dernières commandes</h3>
                  <div className="table-wrapper"><table><thead><tr><th>Réf.</th><th>Total</th><th>Statut</th><th>Date</th><th>Action</th></tr></thead><tbody>
                    {orders.slice(0,5).map(o => (
                      <tr key={o.id}>
                        <td style={{ color:"white", fontWeight:600 }}>{(o.orderId||o.id).slice(0,10)}</td>
                        <td style={{ color:"var(--violet-light)", fontWeight:600 }}>{fmt(o.total)}</td>
                        <td><span className={`badge ${["paid","delivered"].includes(o.status)?"badge-green":o.status==="pending"?"badge-yellow":"badge-red"}`}>{o.status}</span></td>
                        <td>{fmtDate(o.createdAt)}</td>
                        <td><select onChange={e=>setStatus("orders",o.id,e.target.value)} defaultValue={o.status} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"6px", padding:"3px 7px", color:"white", fontSize:"0.77rem" }}>
                          <option value="pending">En attente</option><option value="paid">Payé</option><option value="delivered">Livré</option><option value="cancelled">Annulé</option>
                        </select></td>
                      </tr>
                    ))}
                    {orders.length===0 && <tr><td colSpan={5} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucune commande</td></tr>}
                  </tbody></table></div>
                </div>
              </div>
            )}

            {tab === "users" && (
              <div>
                <h2 style={{ marginBottom:"20px" }}>Utilisateurs ({users.length})</h2>
                <div className="table-wrapper"><table><thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead><tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ color:"white", fontWeight:600 }}>{u.nom||"—"}</td>
                      <td style={{ fontSize:"0.8rem" }}>{u.email}</td>
                      <td><span className={`badge ${u.role==="admin"?"badge-red":"badge-violet"}`}>{u.role}</span></td>
                      <td><span className={`badge ${u.status==="active"?"badge-green":"badge-red"}`}>{u.status||"active"}</span></td>
                      <td style={{ fontSize:"0.78rem" }}>{fmtDate(u.createdAt)}</td>
                      <td style={{ display:"flex", gap:"5px" }}>
                        <button onClick={() => blockU(u.uid||u.id, u.status||"active")} className="btn btn-sm btn-ghost">{u.status==="blocked"?"Débloquer":"Bloquer"}</button>
                        <button onClick={() => del("users",u.id)} className="btn btn-sm" style={{ background:"rgba(204,17,17,0.1)", color:"var(--red-light)", border:"none" }}><Trash2 size={12}/></button>
                      </td>
                    </tr>
                  ))}
                  {users.length===0 && <tr><td colSpan={6} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucun utilisateur</td></tr>}
                </tbody></table></div>
              </div>
            )}

            {tab === "courses" && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"20px" }}>
                  <h2>Formations ({courses.length})</h2>
                  <button className="btn btn-primary btn-sm" onClick={() => { setForm({}); setShowModal("course"); }}><Plus size={14}/> Ajouter</button>
                </div>
                <div className="table-wrapper"><table><thead><tr><th>Titre</th><th>Niveau</th><th>Catégorie</th><th>Durée</th><th>Actions</th></tr></thead><tbody>
                  {courses.map(c => (
                    <tr key={c.id}>
                      <td style={{ color:"white", fontWeight:600 }}>{c.title}</td>
                      <td><span className="badge badge-violet">{c.level}</span></td>
                      <td>{c.category||"—"}</td>
                      <td>{c.duration||"—"}</td>
                      <td style={{ display:"flex", gap:"5px" }}>
                        <button onClick={() => { setForm({...c}); setShowModal("course"); }} className="btn btn-sm btn-ghost"><Edit size={12}/></button>
                        <button onClick={() => del("courses",c.id)} className="btn btn-sm" style={{ background:"rgba(204,17,17,0.1)", color:"var(--red-light)", border:"none" }}><Trash2 size={12}/></button>
                      </td>
                    </tr>
                  ))}
                  {courses.length===0 && <tr><td colSpan={5} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucun cours — ajoutez le premier !</td></tr>}
                </tbody></table></div>
              </div>
            )}

            {tab === "products" && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"20px" }}>
                  <h2>Produits ({products.length})</h2>
                  <button className="btn btn-primary btn-sm" onClick={() => { setForm({}); setImgFile(null); setShowModal("product"); }}><Plus size={14}/> Ajouter</button>
                </div>
                <div className="table-wrapper"><table><thead><tr><th>Nom</th><th>Prix</th><th>Stock</th><th>Catégorie</th><th>Actions</th></tr></thead><tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td style={{ color:"white", fontWeight:600 }}>{p.name}</td>
                      <td style={{ color:"var(--violet-light)", fontWeight:600 }}>{fmt(p.price)}</td>
                      <td><span className={`badge ${p.stock>5?"badge-green":p.stock>0?"badge-yellow":"badge-red"}`}>{p.stock}</span></td>
                      <td>{p.category}</td>
                      <td style={{ display:"flex", gap:"5px" }}>
                        <button onClick={() => { setForm({...p}); setShowModal("product"); }} className="btn btn-sm btn-ghost"><Edit size={12}/></button>
                        <button onClick={() => del("products",p.id)} className="btn btn-sm" style={{ background:"rgba(204,17,17,0.1)", color:"var(--red-light)", border:"none" }}><Trash2 size={12}/></button>
                      </td>
                    </tr>
                  ))}
                  {products.length===0 && <tr><td colSpan={5} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucun produit</td></tr>}
                </tbody></table></div>
              </div>
            )}

            {tab === "orders" && (
              <div>
                <h2 style={{ marginBottom:"20px" }}>Commandes ({orders.length})</h2>
                <div className="table-wrapper"><table><thead><tr><th>Réf.</th><th>Total</th><th>Paiement</th><th>Date</th><th>Statut</th><th>Action</th></tr></thead><tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td style={{ color:"white", fontWeight:600 }}>{(o.orderId||o.id).slice(0,12)}</td>
                      <td style={{ color:"var(--violet-light)", fontWeight:600 }}>{fmt(o.total)}</td>
                      <td style={{ fontSize:"0.8rem" }}>{o.paymentMethod||"—"}</td>
                      <td style={{ fontSize:"0.8rem" }}>{fmtDate(o.createdAt)}</td>
                      <td><span className={`badge ${["paid","delivered"].includes(o.status)?"badge-green":o.status==="pending"?"badge-yellow":"badge-red"}`}>{o.status}</span></td>
                      <td><select onChange={e=>setStatus("orders",o.id,e.target.value)} defaultValue={o.status} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"6px", padding:"3px 7px", color:"white", fontSize:"0.77rem" }}>
                        <option value="pending">En attente</option><option value="paid">Payé</option><option value="delivered">Livré</option><option value="cancelled">Annulé</option>
                      </select></td>
                    </tr>
                  ))}
                  {orders.length===0 && <tr><td colSpan={6} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucune commande</td></tr>}
                </tbody></table></div>
              </div>
            )}

            {tab === "services" && (
              <div>
                <h2 style={{ marginBottom:"20px" }}>Demandes de service ({serviceReqs.length})</h2>
                <div className="table-wrapper"><table><thead><tr><th>Nom</th><th>Service</th><th>Urgence</th><th>Téléphone</th><th>Date</th><th>Statut</th><th>Action</th></tr></thead><tbody>
                  {serviceReqs.map(r => (
                    <tr key={r.id}>
                      <td style={{ color:"white", fontWeight:600 }}>{r.nom}</td>
                      <td style={{ fontSize:"0.8rem" }}>{r.service}</td>
                      <td><span className={`badge ${r.urgence==="tres-urgent"?"badge-red":r.urgence==="urgent"?"badge-yellow":"badge-violet"}`}>{r.urgence}</span></td>
                      <td>{r.phone}</td>
                      <td style={{ fontSize:"0.8rem" }}>{fmtDate(r.createdAt)}</td>
                      <td><span className={`badge ${r.status==="completed"?"badge-green":"badge-yellow"}`}>{r.status||"pending"}</span></td>
                      <td><select onChange={e=>setStatus("service_requests",r.id,e.target.value)} defaultValue={r.status||"pending"} style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"6px", padding:"3px 7px", color:"white", fontSize:"0.77rem" }}>
                        <option value="pending">En attente</option><option value="in_progress">En cours</option><option value="completed">Terminé</option>
                      </select></td>
                    </tr>
                  ))}
                  {serviceReqs.length===0 && <tr><td colSpan={7} style={{ textAlign:"center", padding:"28px", color:"var(--text-muted)" }}>Aucune demande de service</td></tr>}
                </tbody></table></div>
              </div>
            )}

            {tab === "contacts" && (
              <div>
                <h2 style={{ marginBottom:"20px" }}>Messages reçus ({contacts.length})</h2>
                <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                  {contacts.map(c => (
                    <div key={c.id} style={{ background:"var(--bg-card)", border:`1px solid ${c.status==="new"?"var(--violet)":"var(--border)"}`, borderRadius:"var(--radius)", padding:"18px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:"8px", marginBottom:"10px" }}>
                        <span style={{ fontWeight:600 }}>{c.nom} — <span style={{ color:"var(--text-muted)", fontSize:"0.85rem" }}>{c.phone}</span></span>
                        <div style={{ display:"flex", gap:"6px" }}>
                          <span className="badge badge-violet">{c.sujet}</span>
                          <span className={`badge ${c.status==="new"?"badge-red":"badge-green"}`}>{c.status||"new"}</span>
                        </div>
                      </div>
                      <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.6" }}>{c.message}</p>
                      {(c.status==="new"||!c.status) && (
                        <button onClick={() => setStatus("contacts",c.id,"replied")} className="btn btn-sm btn-outline" style={{ marginTop:"12px" }}>✅ Marquer répondu</button>
                      )}
                    </div>
                  ))}
                  {contacts.length===0 && <div style={{ textAlign:"center", padding:"48px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", color:"var(--text-muted)" }}>Aucun message reçu</div>}
                </div>
              </div>
            )}

            {tab === "notifs" && (
              <div>
                <h2 style={{ marginBottom:"8px" }}>Envoyer une notification</h2>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", marginBottom:"28px" }}>Envoyez une notification push à tous les utilisateurs actifs.</p>
                <div style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"28px", maxWidth:"520px", display:"flex", flexDirection:"column", gap:"16px" }}>
                  <div className="form-group"><label className="form-label">Titre *</label>
                    <input className="form-input" value={notifForm.title} onChange={e=>setNotifForm({...notifForm,title:e.target.value})} placeholder="Ex: Nouveau cours disponible !" /></div>
                  <div className="form-group"><label className="form-label">Message *</label>
                    <textarea className="form-input" value={notifForm.message} onChange={e=>setNotifForm({...notifForm,message:e.target.value})} rows={3} placeholder="Contenu..." style={{ resize:"vertical" }} /></div>
                  <div className="form-group"><label className="form-label">Type</label>
                    <select className="form-input" value={notifForm.type} onChange={e=>setNotifForm({...notifForm,type:e.target.value})}>
                      <option value="info">ℹ️ Information</option><option value="success">✅ Succès</option><option value="warning">⚠️ Avertissement</option><option value="course">📚 Formation</option><option value="order">🛍️ Commande</option>
                    </select></div>
                  <div style={{ background:"rgba(123,47,190,0.08)", borderRadius:"10px", padding:"13px", fontSize:"0.875rem", color:"var(--text-secondary)" }}>
                    🔔 Sera envoyée à <strong style={{ color:"white" }}>{users.filter(u=>u.status!=="blocked").length} utilisateurs</strong>
                  </div>
                  <button onClick={broadcastNotif} disabled={sendingNotif} className="btn btn-primary" style={{ width:"fit-content", gap:"8px" }}>
                    <Bell size={15}/> {sendingNotif?"Envoi...":"Envoyer à tous"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal === "course" && (
        <div className="modal-overlay"><div className="modal" style={{ maxWidth:"520px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"22px" }}>
            <h3>{form.id?"Modifier":"Ajouter"} un cours</h3>
            <button onClick={()=>setShowModal(null)} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer" }}><X size={20}/></button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"15px" }}>
            <div className="form-group"><label className="form-label">Titre *</label><input name="title" className="form-input" value={form.title||""} onChange={hf} placeholder="Ex: Maintenance PC complète" /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea name="description" className="form-input" value={form.description||""} onChange={hf} rows={3} style={{ resize:"vertical" }} /></div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
              <div className="form-group"><label className="form-label">Niveau</label>
                <select name="level" className="form-input" value={form.level||"beginner"} onChange={hf}>
                  <option value="beginner">Débutant</option><option value="intermediate">Intermédiaire</option><option value="advanced">Avancé</option>
                </select></div>
              <div className="form-group"><label className="form-label">Durée</label><input name="duration" className="form-input" value={form.duration||""} onChange={hf} placeholder="3h 30min" /></div>
            </div>
            <div className="form-group"><label className="form-label">Catégorie</label>
              <select name="category" className="form-input" value={form.category||""} onChange={hf}>
                <option value="">Choisir...</option>
                {["maintenance","bureautique","programmation","reseaux","securite"].map(c=><option key={c} value={c}>{c}</option>)}
              </select></div>
            <div className="form-group"><label className="form-label">URL contenu</label><input name="contentUrl" className="form-input" value={form.contentUrl||""} onChange={hf} placeholder="https://..." /></div>
            <button onClick={saveCourse} className="btn btn-primary" disabled={saving} style={{ justifyContent:"center" }}>{saving?"Sauvegarde...":"✅ Sauvegarder"}</button>
          </div>
        </div></div>
      )}

      {showModal === "product" && (
        <div className="modal-overlay"><div className="modal" style={{ maxWidth:"520px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"22px" }}>
            <h3>{form.id?"Modifier":"Ajouter"} un produit</h3>
            <button onClick={()=>setShowModal(null)} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer" }}><X size={20}/></button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"15px" }}>
            <div className="form-group"><label className="form-label">Nom *</label><input name="name" className="form-input" value={form.name||""} onChange={hf} /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea name="description" className="form-input" value={form.description||""} onChange={hf} rows={3} style={{ resize:"vertical" }} /></div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"10px" }}>
              <div className="form-group"><label className="form-label">Prix (FCFA) *</label><input type="number" name="price" className="form-input" value={form.price||""} onChange={hf} /></div>
              <div className="form-group"><label className="form-label">Ancien prix</label><input type="number" name="oldPrice" className="form-input" value={form.oldPrice||""} onChange={hf} /></div>
              <div className="form-group"><label className="form-label">Stock</label><input type="number" name="stock" className="form-input" value={form.stock||""} onChange={hf} /></div>
            </div>
            <div className="form-group"><label className="form-label">Catégorie</label>
              <select name="category" className="form-input" value={form.category||""} onChange={hf}>
                <option value="">Choisir...</option>
                {["ordinateurs","telephones","imprimantes","accessoires","stockage","ecrans"].map(c=><option key={c} value={c}>{c}</option>)}
              </select></div>
            <div className="form-group"><label className="form-label">Image</label><input type="file" accept="image/*" onChange={e=>setImgFile(e.target.files?.[0])} className="form-input" /></div>
            <button onClick={saveProduct} className="btn btn-primary" disabled={saving} style={{ justifyContent:"center" }}>{saving?"Upload & Sauvegarde...":"✅ Sauvegarder"}</button>
          </div>
        </div></div>
      )}
    </div>
  );
};

export default Admin;

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { Play, Lock, Clock, Users, Filter, Search } from "lucide-react";
import toast from "react-hot-toast";
import { PromoBanner } from "./Monetisation";

const DEMO_COURSES = [
  { id:"1", title:"Maintenance PC Complète", description:"Apprenez à diagnostiquer et réparer les pannes informatiques courantes.", level:"beginner", duration:"4h 30min", students:120, contentUrl:"#", category:"maintenance", img:"🖥️" },
  { id:"2", title:"Word & Excel Avancé", description:"Maîtrisez les outils bureautiques essentiels pour votre carrière.", level:"intermediate", duration:"3h 00min", students:89, contentUrl:"#", category:"bureautique", img:"📊" },
  { id:"3", title:"Introduction à Python", description:"Programmez vos premières applications avec Python.", level:"beginner", duration:"6h 00min", students:67, contentUrl:"#", category:"programmation", img:"🐍" },
  { id:"4", title:"Réseaux & Configuration WiFi", description:"Installez et sécurisez vos réseaux locaux et sans fil.", level:"advanced", duration:"5h 00min", students:45, contentUrl:"#", category:"reseaux", img:"📡" },
  { id:"5", title:"Sécurité Informatique", description:"Protégez vos données et apprenez les bonnes pratiques.", level:"intermediate", duration:"3h 30min", students:38, contentUrl:"#", category:"securite", img:"🔒" },
  { id:"6", title:"Installation Windows & Drivers", description:"Installez et configurez Windows de A à Z.", level:"beginner", duration:"2h 00min", students:95, contentUrl:"#", category:"maintenance", img:"🪟" },
];

const LEVELS = { beginner:"Débutant", intermediate:"Intermédiaire", advanced:"Avancé" };
const LEVEL_COLORS = { beginner:"var(--green, #4ade80)", intermediate:"#f59e0b", advanced:"var(--red)" };

const Formations = ({ onAuthOpen }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState(DEMO_COURSES);
  const [filtered, setFiltered] = useState(DEMO_COURSES);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load from Firebase if available
    const load = async () => {
      try {
        setLoading(true);
        const snap = await getDocs(query(collection(db, "courses"), orderBy("createdAt", "desc")));
        if (!snap.empty) {
          const data = snap.docs.map(d => ({ id:d.id, ...d.data() }));
          setCourses(data);
          setFiltered(data);
        }
      } catch {
        // Use demo data
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    let f = courses;
    if (level !== "all") f = f.filter(c => c.level === level);
    if (search) f = f.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
    setFiltered(f);
  }, [search, level, courses]);

  const enroll = (course) => {
    if (!user) return onAuthOpen();
    toast.success(`Inscription à "${course.title}" !`);
  };

  return (
    <div className="section">
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom:"48px" }}>
          <span className="badge badge-violet" style={{ marginBottom:"12px" }}>Formations</span>
          <h1 className="section-title">Nos cours informatiques</h1>
          <p className="section-sub">
            Apprenez à votre rythme avec des formateurs experts. Contenus vidéo, PDF et exercices pratiques.
          </p>
        </div>

        {/* Filters */}
        <div style={{ display:"flex", gap:"16px", flexWrap:"wrap", marginBottom:"40px", alignItems:"center" }}>
          <div style={{ position:"relative", flex:"1 1 260px" }}>
            <Search size={16} style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)" }} />
            <input className="form-input" style={{ paddingLeft:"42px" }} placeholder="Rechercher un cours..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
            {[["all","Tous"],["beginner","Débutant"],["intermediate","Intermédiaire"],["advanced","Avancé"]].map(([v,l]) => (
              <button key={v} onClick={() => setLevel(v)} className="btn btn-sm" style={{
                background: level===v ? "var(--violet)" : "transparent",
                border: level===v ? "none" : "1px solid var(--border)",
                color: level===v ? "white" : "var(--text-secondary)",
              }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Promo upsell */}
        <PromoBanner onAuthOpen={onAuthOpen} />

        {/* Grid */}
        {loading ? (
          <div style={{ textAlign:"center", padding:"80px", color:"var(--text-muted)" }}>Chargement...</div>
        ) : (
          <div className="grid-3">
            {filtered.map(c => (
              <div key={c.id} className="card" style={{ display:"flex", flexDirection:"column", gap:"16px", cursor:"pointer" }}>
                {/* Thumbnail */}
                <div style={{ fontSize:"3rem", textAlign:"center", padding:"24px", background:"rgba(123,47,190,0.08)", borderRadius:"10px" }}>
                  {c.img || "📚"}
                </div>

                {/* Meta */}
                <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                  <span className="badge" style={{ background:`${LEVEL_COLORS[c.level]}22`, color:LEVEL_COLORS[c.level], border:`1px solid ${LEVEL_COLORS[c.level]}44` }}>
                    {LEVELS[c.level] || c.level}
                  </span>
                  {c.category && <span className="badge badge-violet">{c.category}</span>}
                </div>

                <h3 style={{ fontSize:"1.05rem" }}>{c.title}</h3>
                <p style={{ color:"var(--text-secondary)", fontSize:"0.875rem", lineHeight:"1.6", flexGrow:1 }}>{c.description}</p>

                {/* Stats */}
                <div style={{ display:"flex", gap:"16px", color:"var(--text-muted)", fontSize:"0.8rem" }}>
                  {c.duration && <span style={{ display:"flex", alignItems:"center", gap:"5px" }}><Clock size={13}/>{c.duration}</span>}
                  {c.students && <span style={{ display:"flex", alignItems:"center", gap:"5px" }}><Users size={13}/>{c.students}</span>}
                </div>

                {/* Action */}
                <button onClick={() => enroll(c)} className="btn btn-primary" style={{ justifyContent:"center", gap:"8px" }}>
                  {user ? <><Play size={15}/> Suivre le cours</> : <><Lock size={15}/> S'inscrire</>}
                </button>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign:"center", padding:"80px", color:"var(--text-muted)" }}>
            Aucun cours trouvé pour cette recherche.
          </div>
        )}
      </div>
    </div>
  );
};

export default Formations;

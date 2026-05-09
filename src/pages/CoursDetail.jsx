import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { doc, getDoc, addDoc, collection, serverTimestamp, query, where, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { useSub } from "../contexts/SubContext";
import { Play, FileText, Lock, ChevronLeft, ChevronRight, CheckCircle, Clock, Users, Award } from "lucide-react";
import { fmt, fmtDate } from "../utils/helpers";
import { PageLoader } from "../components/Skeleton";
import toast from "react-hot-toast";

// Demo course data
const DEMO_COURSE = {
  id:"1", title:"Maintenance PC Complète", description:"Apprenez à diagnostiquer et réparer les pannes informatiques courantes, de la panne matérielle au logiciel.",
  level:"beginner", duration:"4h 30min", students:120, category:"maintenance",
  instructor:"Expert BRAVO'", rating:4.7, reviews:34,
  chapters:[
    { id:"c1", title:"Introduction à la maintenance", type:"video", url:"https://www.youtube.com/embed/dQw4w9WgXcQ", duration:"15min", free:true },
    { id:"c2", title:"Composants d'un PC", type:"video", url:"https://www.youtube.com/embed/dQw4w9WgXcQ", duration:"28min", free:true },
    { id:"c3", title:"Démontage et nettoyage", type:"video", url:"https://www.youtube.com/embed/dQw4w9WgXcQ", duration:"35min", free:false },
    { id:"c4", title:"Diagnostic des pannes", type:"pdf", url:"#", duration:"45min", free:false },
    { id:"c5", title:"Remplacement de RAM & SSD", type:"video", url:"https://www.youtube.com/embed/dQw4w9WgXcQ", duration:"40min", free:false },
    { id:"c6", title:"Réinstallation Windows", type:"video", url:"https://www.youtube.com/embed/dQw4w9WgXcQ", duration:"55min", free:false },
  ]
};

const CoursDetail = ({ onAuthOpen }) => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isPremium, isBasic } = useSub();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const [enrollment, setEnrollment] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [completedChapters, setCompletedChapters] = useState(new Set());

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "courses", id));
        if (snap.exists()) setCourse({ id:snap.id, ...snap.data() });
        else setCourse(DEMO_COURSE);
      } catch { setCourse(DEMO_COURSE); }

      if (user) {
        try {
          const q = query(collection(db, "enrollments"), where("userId","==",user.uid), where("courseId","==",id));
          const snap2 = await getDocs(q);
          if (!snap2.empty) {
            const data = snap2.docs[0].data();
            setEnrollment({ id:snap2.docs[0].id, ...data });
            setCompletedChapters(new Set(data.completedChapters || []));
          }
        } catch {}
      }
      setLoading(false);
    };
    load();
  }, [id, user]);

  const enroll = async () => {
    if (!user) return onAuthOpen();
    if (!isBasic && !isPremium) {
      toast.error("Abonnement requis pour accéder à ce cours");
      return navigate("/abonnement");
    }
    try {
      const ref = await addDoc(collection(db, "enrollments"), {
        userId: user.uid, courseId: id, courseTitle: course?.title,
        progress: 0, completedChapters: [],
        enrolledAt: serverTimestamp(),
      });
      setEnrollment({ id:ref.id, userId:user.uid, courseId:id, progress:0 });
      toast.success("Inscription réussie ! Bonne formation 🎓");
    } catch { toast.error("Erreur d'inscription"); }
  };

  const markComplete = async (chapterId) => {
    if (!enrollment) return;
    setCompleting(true);
    const updated = new Set([...completedChapters, chapterId]);
    setCompletedChapters(updated);
    const progress = Math.round((updated.size / (course?.chapters?.length || 1)) * 100);
    try {
      await updateDoc(doc(db, "enrollments", enrollment.id), {
        completedChapters: [...updated], progress,
        ...(progress === 100 ? { completedAt: serverTimestamp() } : {})
      });
      if (progress === 100) toast.success("🎉 Cours terminé ! Félicitations !");
    } catch {}
    setCompleting(false);
  };

  if (loading) return <PageLoader />;

  const c = course || DEMO_COURSE;
  const chapters = c.chapters || [];
  const current = chapters[activeChapter];
  const canView = (ch) => ch.free || enrollment || isBasic || isPremium;
  const progress = enrollment ? Math.round((completedChapters.size / chapters.length) * 100) : 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ background:"var(--bg-card)", borderBottom:"1px solid var(--border)", padding:"14px 24px" }}>
        <div className="container" style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:"0.875rem" }}>
          <Link to="/formations" style={{ color:"var(--text-muted)", textDecoration:"none" }}>Formations</Link>
          <ChevronRight size={14} style={{ color:"var(--text-muted)" }} />
          <span style={{ color:"white", fontWeight:600 }}>{c.title}</span>
        </div>
      </div>

      <div className="container" style={{ padding:"32px 24px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:"32px", alignItems:"start" }}>
          {/* Main content */}
          <div>
            {/* Video / PDF player */}
            {enrollment || current?.free ? (
              <div style={{ borderRadius:"var(--radius)", overflow:"hidden", background:"#000", marginBottom:"24px", aspectRatio:"16/9" }}>
                {current?.type === "video" ? (
                  <iframe
                    src={current.url}
                    style={{ width:"100%", height:"100%", border:"none" }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : current?.type === "pdf" ? (
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", background:"var(--bg-card)", flexDirection:"column", gap:"16px" }}>
                    <FileText size={64} style={{ color:"var(--violet-light)" }} />
                    <p style={{ color:"var(--text-secondary)" }}>Document PDF</p>
                    <a href={current.url} target="_blank" rel="noreferrer" className="btn btn-primary">
                      📄 Ouvrir le PDF
                    </a>
                  </div>
                ) : null}
              </div>
            ) : (
              <div style={{ borderRadius:"var(--radius)", overflow:"hidden", background:"linear-gradient(135deg, var(--bg-card2), #1a0040)", marginBottom:"24px", aspectRatio:"16/9", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:"20px", border:"1px solid var(--border)" }}>
                <Lock size={48} style={{ color:"var(--violet-light)" }} />
                <h3 style={{ textAlign:"center" }}>Contenu verrouillé</h3>
                <p style={{ color:"var(--text-secondary)", textAlign:"center", maxWidth:"340px" }}>
                  Inscrivez-vous à ce cours pour accéder à tout le contenu.
                </p>
                <button onClick={enroll} className="btn btn-primary btn-lg">
                  🎓 S'inscrire au cours
                </button>
              </div>
            )}

            {/* Chapter title + progress */}
            {current && (
              <div style={{ marginBottom:"20px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"12px" }}>
                  <div>
                    <h2 style={{ fontSize:"1.3rem", marginBottom:"6px" }}>
                      {current.title}
                    </h2>
                    <div style={{ display:"flex", gap:"12px", color:"var(--text-muted)", fontSize:"0.85rem" }}>
                      <span>Chapitre {activeChapter + 1}/{chapters.length}</span>
                      {current.duration && <span><Clock size={13} style={{ display:"inline" }} /> {current.duration}</span>}
                      {current.type === "video" ? <span>🎬 Vidéo</span> : <span>📄 PDF</span>}
                    </div>
                  </div>
                  {enrollment && (
                    <button
                      onClick={() => markComplete(current.id)}
                      disabled={completing || completedChapters.has(current.id)}
                      className={`btn btn-sm ${completedChapters.has(current.id) ? "btn-ghost" : "btn-primary"}`}
                      style={{ gap:"6px" }}
                    >
                      <CheckCircle size={15} />
                      {completedChapters.has(current.id) ? "Terminé" : "Marquer terminé"}
                    </button>
                  )}
                </div>

                {enrollment && (
                  <div style={{ marginTop:"16px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:"0.8rem", color:"var(--text-muted)", marginBottom:"6px" }}>
                      <span>Progression</span>
                      <span>{progress}%</span>
                    </div>
                    <div style={{ height:"6px", background:"rgba(255,255,255,0.08)", borderRadius:"50px" }}>
                      <div style={{ height:"100%", background:"linear-gradient(90deg, var(--violet), var(--violet-light))", borderRadius:"50px", width:`${progress}%`, transition:"width 0.5s ease" }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation */}
            <div style={{ display:"flex", gap:"12px", justifyContent:"space-between" }}>
              <button
                onClick={() => setActiveChapter(p => Math.max(0, p-1))}
                disabled={activeChapter === 0}
                className="btn btn-ghost btn-sm"
                style={{ gap:"6px" }}
              >
                <ChevronLeft size={16}/> Précédent
              </button>
              <button
                onClick={() => setActiveChapter(p => Math.min(chapters.length-1, p+1))}
                disabled={activeChapter === chapters.length-1}
                className="btn btn-primary btn-sm"
                style={{ gap:"6px" }}
              >
                Suivant <ChevronRight size={16}/>
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ position:"sticky", top:"90px" }}>
            {/* Course info card */}
            <div style={{ background:"var(--bg-card2)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"24px", marginBottom:"20px" }}>
              <h3 style={{ marginBottom:"16px" }}>{c.title}</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:"10px", marginBottom:"20px" }}>
                {[
                  [<Clock size={14}/>, c.duration],
                  [<Users size={14}/>, `${c.students} étudiants`],
                  ["⭐", `${c.rating || 4.5}/5 (${c.reviews || 0} avis)`],
                  [<Award size={14}/>, "Certificat inclus"],
                ].map(([icon,val],i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:"10px", fontSize:"0.875rem", color:"var(--text-secondary)" }}>
                    <span style={{ color:"var(--violet-light)" }}>{icon}</span>
                    {val}
                  </div>
                ))}
              </div>
              {enrollment ? (
                <div style={{ display:"flex", alignItems:"center", gap:"8px", color:"#4ade80", fontWeight:600, fontSize:"0.9rem" }}>
                  <CheckCircle size={16}/> Inscrit
                </div>
              ) : (
                <button onClick={enroll} className="btn btn-primary" style={{ width:"100%", justifyContent:"center" }}>
                  🎓 S'inscrire
                </button>
              )}
            </div>

            {/* Chapter list */}
            <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", overflow:"hidden" }}>
              <div style={{ padding:"16px 18px", borderBottom:"1px solid var(--border)", fontFamily:"Syne, sans-serif", fontWeight:700, fontSize:"0.9rem" }}>
                Chapitres ({chapters.length})
              </div>
              {chapters.map((ch, i) => {
                const accessible = canView(ch);
                const isActive = i === activeChapter;
                const isDone = completedChapters.has(ch.id);
                return (
                  <div
                    key={ch.id}
                    onClick={() => accessible && setActiveChapter(i)}
                    style={{
                      display:"flex", alignItems:"center", gap:"12px",
                      padding:"12px 16px", borderBottom:"1px solid rgba(255,255,255,0.04)",
                      cursor: accessible ? "pointer" : "not-allowed",
                      background: isActive ? "rgba(123,47,190,0.12)" : "transparent",
                      borderLeft:`3px solid ${isActive ? "var(--violet)" : "transparent"}`,
                      transition:"all 0.15s",
                      opacity: accessible ? 1 : 0.5,
                    }}
                  >
                    <div style={{ width:"28px", height:"28px", borderRadius:"50%", background: isDone ? "rgba(74,222,128,0.15)" : isActive ? "rgba(123,47,190,0.2)" : "rgba(255,255,255,0.06)", border:`1px solid ${isDone ? "#4ade80" : isActive ? "var(--violet)" : "var(--border)"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:"0.75rem" }}>
                      {isDone ? <CheckCircle size={13} style={{ color:"#4ade80" }} /> : accessible ? (ch.type==="video" ? <Play size={11}/> : <FileText size={11}/>) : <Lock size={11}/>}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:"0.82rem", fontWeight: isActive ? 600 : 400, color: isActive ? "white" : "var(--text-secondary)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                        {ch.title}
                      </p>
                      <p style={{ fontSize:"0.72rem", color:"var(--text-muted)" }}>{ch.duration} · {ch.type}</p>
                    </div>
                    {ch.free && <span className="badge badge-green" style={{ fontSize:"0.65rem", padding:"2px 6px" }}>Gratuit</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursDetail;

// Skeleton loader
export const Skeleton = ({ width = "100%", height = "20px", borderRadius = "8px", style = {} }) => (
  <div style={{
    width, height, borderRadius,
    background: "linear-gradient(90deg, rgba(123,47,190,0.08) 25%, rgba(123,47,190,0.15) 50%, rgba(123,47,190,0.08) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite",
    ...style,
  }} />
);

// Card skeleton
export const CardSkeleton = () => (
  <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"24px", display:"flex", flexDirection:"column", gap:"12px" }}>
    <Skeleton height="140px" borderRadius="10px" />
    <Skeleton width="60%" height="14px" />
    <Skeleton height="18px" />
    <Skeleton width="80%" height="14px" />
    <Skeleton width="80%" height="14px" />
    <Skeleton height="40px" borderRadius="8px" style={{ marginTop:"8px" }} />
  </div>
);

// Spinner
export const Spinner = ({ size = 36, color = "var(--violet)" }) => (
  <div style={{ display:"inline-block", width:size, height:size }}>
    <svg viewBox="0 0 50 50" style={{ animation:"spin 0.8s linear infinite" }}>
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeWidth="4" strokeDasharray="80 20" strokeLinecap="round" />
    </svg>
  </div>
);

// Full page loader
export const PageLoader = () => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh", flexDirection:"column", gap:"16px" }}>
    <Spinner size={48} />
    <p style={{ color:"var(--text-muted)", fontSize:"0.9rem" }}>Chargement...</p>
  </div>
);

// Empty state
export const EmptyState = ({ icon = "📭", title = "Aucun élément", desc = "", action }) => (
  <div style={{ textAlign:"center", padding:"72px 24px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
    <div style={{ fontSize:"3.5rem", marginBottom:"16px" }}>{icon}</div>
    <h3 style={{ marginBottom:"8px" }}>{title}</h3>
    {desc && <p style={{ color:"var(--text-secondary)", fontSize:"0.9rem", marginBottom:"24px" }}>{desc}</p>}
    {action}
  </div>
);

export default Skeleton;

// CSS for shimmer & spin
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    @keyframes spin { to { transform: rotate(360deg); } }
  `;
  if (!document.head.querySelector("#skeleton-styles")) {
    style.id = "skeleton-styles";
    document.head.appendChild(style);
  }
}

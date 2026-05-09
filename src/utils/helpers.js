// Format currency FCFA
export const fmt = (n) => {
  if (!n && n !== 0) return "—";
  return Number(n).toLocaleString("fr-CI") + " FCFA";
};

// Format date
export const fmtDate = (ts, opts = {}) => {
  if (!ts) return "—";
  const d = ts?.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
  return d.toLocaleDateString("fr-CI", { day:"2-digit", month:"short", year:"numeric", ...opts });
};

// Format relative time
export const fmtRelative = (ts) => {
  if (!ts) return "";
  const d = ts?.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m}min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h}h`;
  const days = Math.floor(h / 24);
  if (days < 7) return `Il y a ${days}j`;
  return fmtDate(ts);
};

// Generate order ID
export const genOrderId = () => `ORD-${Date.now().toString(36).toUpperCase()}`;

// Truncate text
export const truncate = (str, n = 100) =>
  str?.length > n ? str.slice(0, n) + "…" : str;

// Discount percentage
export const discountPct = (price, oldPrice) =>
  oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0;

// Stars array
export const starsArray = (rating) =>
  [1, 2, 3, 4, 5].map(n => ({
    n,
    fill: n <= Math.round(rating || 0),
  }));

// Validate email
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Validate phone (CI format)
export const isValidPhone = (phone) => /^[0-9\s\+]{8,15}$/.test(phone.trim());

// Firebase error messages in French
export const firebaseError = (code) => {
  const map = {
    "auth/user-not-found": "Aucun compte avec cet email",
    "auth/wrong-password": "Mot de passe incorrect",
    "auth/email-already-in-use": "Cet email est déjà utilisé",
    "auth/weak-password": "Mot de passe trop faible (min. 6 caractères)",
    "auth/invalid-email": "Email invalide",
    "auth/too-many-requests": "Trop de tentatives. Réessayez plus tard",
    "auth/network-request-failed": "Erreur réseau. Vérifiez votre connexion",
    "permission-denied": "Accès refusé",
  };
  return map[code] || "Une erreur s'est produite";
};

// ===== BRAVO' — Coordonnées officielles =====
export const CONTACTS = {
  whatsapp: "+33644699674",           // WhatsApp (sans espaces ni +)
  whatsappDisplay: "+33 6 44 69 96 74",
  phone: "+22501405564 14",
  phoneDisplay: "+225 01 40 55 64 14",
  email: "contact@bravo-ci.com",
  emailSupport: "support@bravo-ci.com",
  address: "Abidjan, Côte d'Ivoire",
  facebook: "https://facebook.com/bravoCI",
  whatsappLink: "https://wa.me/33644699674",
  whatsappMsgLink: (msg = "Bonjour BRAVO' 👋 Je souhaite avoir plus d'informations.") =>
    `https://wa.me/33644699674?text=${encodeURIComponent(msg)}`,
};

// ===== Plan tarifaires =====
export const PLANS = {
  free:    { id:"free",    name:"Gratuit",  price:0,    courses:3,   badge:"Gratuit",     color:"var(--text-muted)" },
  basic:   { id:"basic",   name:"Basique",  price:2000, courses:10,  badge:"Basique",     color:"var(--violet)" },
  premium: { id:"premium", name:"Premium",  price:5000, courses:999, badge:"Premium ⭐",  color:"#f59e0b" },
};

// ===== CinetPay (clés gérées côté Firebase Functions — jamais ici) =====
export const CINETPAY_ENDPOINT = "https://us-central1-personnel-944d9.cloudfunctions.net/initPayment";

// ===== Services & Prix =====
export const SERVICE_PRICES = {
  depannage:   { min: 5000,  max: 25000 },
  installation:{ min: 3000,  max: 15000 },
  reseau:      { min: 5000,  max: 20000 },
  maintenance: { min: 5000,  max: 12000 },
  formation:   { min: 10000, max: 25000 },
  entreprise:  { min: 50000, max: 200000 },
};

import { createContext, useContext, useState, useEffect } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";

const SubContext = createContext(null);

export const PLANS = {
  free: { id:"free", name:"Gratuit", price:0, courses:3, badge:"Gratuit", color:"var(--border)" },
  basic: { id:"basic", name:"Basique", price:2000, courses:10, badge:"Basique", color:"var(--violet)" },
  premium: { id:"premium", name:"Premium", price:5000, courses:999, badge:"Premium ⭐", color:"var(--red)" },
};

export const SubProvider = ({ children }) => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setSubscription(null); setLoading(false); return; }
    const unsub = onSnapshot(doc(db, "subscriptions", user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        // Check if subscription is still active
        const now = new Date();
        const expiry = data.expiresAt?.seconds ? new Date(data.expiresAt.seconds * 1000) : null;
        if (expiry && expiry > now) {
          setSubscription(data);
        } else {
          setSubscription({ plan:"free" });
        }
      } else {
        setSubscription({ plan:"free" });
      }
      setLoading(false);
    }, () => {
      setSubscription({ plan:"free" });
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const isPremium = subscription?.plan === "premium";
  const isBasic = subscription?.plan === "basic" || isPremium;
  const currentPlan = PLANS[subscription?.plan || "free"];

  const canAccessCourse = (courseIndex) => {
    if (isPremium) return true;
    if (isBasic) return courseIndex < PLANS.basic.courses;
    return courseIndex < PLANS.free.courses; // 3 free courses
  };

  return (
    <SubContext.Provider value={{ subscription, loading, isPremium, isBasic, currentPlan, canAccessCourse }}>
      {children}
    </SubContext.Provider>
  );
};

export const useSub = () => useContext(SubContext);

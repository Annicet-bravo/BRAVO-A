import { createContext, useContext, useState, useEffect } from "react";
import {
  collection, query, where, onSnapshot, orderBy,
  updateDoc, doc, addDoc, serverTimestamp, limit
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";

const NotifContext = createContext(null);

export const NotifProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => setNotifs([]));
    return unsub;
  }, [user]);

  const unread = notifs.filter(n => !n.read).length;

  const markRead = async (id) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true });
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await Promise.all(notifs.filter(n => !n.read).map(n => updateDoc(doc(db, "notifications", n.id), { read: true })));
    } catch {}
  };

  // Helper to push a notification (used by admin or functions)
  const pushNotif = async (userId, { title, message, type = "info", link = "" }) => {
    try {
      await addDoc(collection(db, "notifications"), {
        userId, title, message, type, link,
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch {}
  };

  return (
    <NotifContext.Provider value={{ notifs, unread, markRead, markAllRead, pushNotif }}>
      {children}
    </NotifContext.Provider>
  );
};

export const useNotif = () => useContext(NotifContext);

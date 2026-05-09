import { useState, useEffect, useRef } from "react";
import {
  collection, addDoc, query, orderBy, limit,
  onSnapshot, serverTimestamp, getDocs, where
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { Send, Paperclip, Mic, MicOff, Image, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";

const SUPPORT_ID = "support"; // ID fictif du support

const ChatPage = ({ onAuthOpen }) => {
  const { user, userData } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const mediaRef = useRef(null);
  const chunks = useRef([]);
  const bottomRef = useRef(null);

  // Real-time listener
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "messages"),
      where("participants", "array-contains", user.uid),
      orderBy("createdAt", "asc"),
      limit(100)
    );
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id:d.id, ...d.data() })));
    }, () => {
      // Firestore rules not yet deployed — show demo
      setMessages(DEMO_MSGS);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  const send = async (content, type="text", fileUrl="") => {
    if (!content.trim() && type === "text") return;
    if (!user) return onAuthOpen();
    try {
      await addDoc(collection(db, "messages"), {
        senderId: user.uid,
        receiverId: SUPPORT_ID,
        participants: [user.uid, SUPPORT_ID],
        senderName: userData?.nom || user.displayName || "Utilisateur",
        type,
        content,
        fileUrl,
        createdAt: serverTimestamp(),
      });
      setText("");
    } catch {
      // Demo mode
      setMessages(prev => [...prev, {
        id: Date.now(), senderId: user.uid,
        senderName: userData?.nom || "Vous",
        type:"text", content, createdAt: { seconds: Date.now()/1000 }
      }]);
      setText("");
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `messages/${user.uid}/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      const isImg = file.type.startsWith("image/");
      await send(file.name, isImg ? "image" : "file", url);
      toast.success("Fichier envoyé !");
    } catch {
      toast.error("Erreur envoi fichier");
    } finally {
      setUploading(false);
    }
  };

  const toggleRecord = async () => {
    if (recording) {
      mediaRef.current?.stop();
      setRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
        const mr = new MediaRecorder(stream);
        mediaRef.current = mr;
        chunks.current = [];
        mr.ondataavailable = e => chunks.current.push(e.data);
        mr.onstop = async () => {
          const blob = new Blob(chunks.current, { type:"audio/webm" });
          const storageRef = ref(storage, `messages/${user.uid}/audio_${Date.now()}.webm`);
          await uploadBytes(storageRef, blob);
          const url = await getDownloadURL(storageRef);
          await send("🎙️ Message vocal", "audio", url);
          stream.getTracks().forEach(t => t.stop());
          toast.success("Message vocal envoyé !");
        };
        mr.start();
        setRecording(true);
      } catch {
        toast.error("Impossible d'accéder au microphone");
      }
    }
  };

  const fmtTime = (ts) => {
    if (!ts) return "";
    const d = ts.seconds ? new Date(ts.seconds*1000) : new Date(ts);
    return d.toLocaleTimeString("fr-CI", { hour:"2-digit", minute:"2-digit" });
  };

  if (!user) {
    return (
      <div className="section" style={{ textAlign:"center" }}>
        <div className="container" style={{ maxWidth:"500px" }}>
          <MessageSquare size={60} style={{ color:"var(--violet-light)", marginBottom:"24px" }} />
          <h2 style={{ marginBottom:"16px" }}>Chat & Support</h2>
          <p style={{ color:"var(--text-secondary)", marginBottom:"32px" }}>Connecte-toi pour discuter avec notre équipe.</p>
          <button onClick={onAuthOpen} className="btn btn-primary btn-lg">Se connecter</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height:"calc(100vh - 70px)", display:"flex", flexDirection:"column" }}>
      {/* Header */}
      <div style={{ padding:"16px 24px", background:"var(--bg-card)", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:"14px" }}>
        <div style={{ width:"42px", height:"42px", borderRadius:"50%", background:"linear-gradient(135deg, var(--violet), var(--red))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem" }}>
          🎓
        </div>
        <div>
          <div style={{ fontWeight:700, fontFamily:"Syne, sans-serif" }}>Support BRAVO'</div>
          <div style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"0.8rem", color:"#4ade80" }}>
            <span style={{ width:"7px", height:"7px", background:"#4ade80", borderRadius:"50%" }} />
            En ligne
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:"24px", display:"flex", flexDirection:"column", gap:"16px" }}>
        {messages.length === 0 && (
          <div style={{ textAlign:"center", padding:"40px", color:"var(--text-muted)" }}>
            <MessageSquare size={40} style={{ marginBottom:"16px", opacity:0.4 }} />
            <p>Envoyez un message pour démarrer la conversation.</p>
          </div>
        )}
        {messages.map(m => {
          const isMe = m.senderId === user?.uid;
          return (
            <div key={m.id} style={{ display:"flex", justifyContent: isMe ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth:"70%", padding:"12px 16px", borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: isMe ? "var(--violet)" : "var(--bg-card2)",
                border: isMe ? "none" : "1px solid var(--border)",
              }}>
                {!isMe && <p style={{ fontSize:"0.75rem", color:"var(--violet-light)", fontWeight:600, marginBottom:"4px" }}>{m.senderName}</p>}
                {m.type === "image" && m.fileUrl ? (
                  <img src={m.fileUrl} alt="" style={{ maxWidth:"240px", borderRadius:"8px", display:"block", marginBottom:"6px" }} />
                ) : m.type === "audio" && m.fileUrl ? (
                  <audio controls style={{ maxWidth:"240px" }}><source src={m.fileUrl} /></audio>
                ) : m.type === "file" && m.fileUrl ? (
                  <a href={m.fileUrl} target="_blank" rel="noreferrer" style={{ color:"var(--violet-light)", fontSize:"0.85rem" }}>📎 {m.content}</a>
                ) : (
                  <p style={{ fontSize:"0.9rem", lineHeight:"1.5" }}>{m.content}</p>
                )}
                <p style={{ fontSize:"0.72rem", color: isMe ? "rgba(255,255,255,0.55)" : "var(--text-muted)", marginTop:"4px", textAlign:"right" }}>
                  {fmtTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding:"16px 24px", background:"var(--bg-card)", borderTop:"1px solid var(--border)", display:"flex", gap:"10px", alignItems:"center" }}>
        <label style={{ cursor:"pointer", padding:"8px", borderRadius:"8px", background:"rgba(255,255,255,0.05)", color:"var(--text-muted)", display:"flex" }}>
          <Paperclip size={18} />
          <input type="file" style={{ display:"none" }} onChange={handleFile} accept="image/*,.pdf" />
        </label>

        <button onClick={toggleRecord} style={{ padding:"8px", borderRadius:"8px", background: recording ? "rgba(204,17,17,0.2)" : "rgba(255,255,255,0.05)", border:`1px solid ${recording ? "var(--red)" : "transparent"}`, color: recording ? "var(--red)" : "var(--text-muted)", cursor:"pointer", display:"flex" }}>
          {recording ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          className="form-input"
          style={{ flex:1 }}
          placeholder="Écrivez votre message..."
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && send(text)}
        />

        <button onClick={() => send(text)} className="btn btn-primary" style={{ padding:"10px 16px" }} disabled={!text.trim() || uploading}>
          <Send size={17} />
        </button>
      </div>
    </div>
  );
};

const DEMO_MSGS = [
  { id:1, senderId:"support", senderName:"Support BRAVO'", type:"text", content:"Bonjour ! 👋 Bienvenue sur BRAVO'. Comment puis-je vous aider aujourd'hui ?", createdAt:{ seconds: Date.now()/1000 - 60 } },
];

export default ChatPage;

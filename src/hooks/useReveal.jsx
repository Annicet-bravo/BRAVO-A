import { useEffect, useRef, useState } from "react";

// Hook — fade+slide in on scroll
export const useReveal = (threshold = 0.12) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
};

// Animated section wrapper
export const Reveal = ({ children, delay = 0, className = "", style = {} }) => {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "visible" : ""} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Animated counter
export const Counter = ({ end, duration = 1800, suffix = "", prefix = "" }) => {
  const [count, setCount] = useState(0);
  const { ref, visible } = useReveal();

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [visible, end, duration]);

  return (
    <span ref={ref} className="count-up">
      {prefix}{count.toLocaleString("fr-CI")}{suffix}
    </span>
  );
};

// Scroll progress bar
export const ScrollProgress = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="scroll-progress"
      style={{ width: `${progress}%` }}
    />
  );
};

// Floating WhatsApp / Chat button
export const FloatingChat = ({ onAuthOpen }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 3000);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <a
      href="https://wa.me/33644699674?text=Bonjour%20BRAVO'%20%F0%9F%91%8B"
      target="_blank"
      rel="noreferrer"
      className="fab scale-pop"
      title="Contactez-nous sur WhatsApp"
      style={{ textDecoration: "none", color: "white", fontSize: "1.4rem" }}
    >
      💬
    </a>
  );
};

// Animated stat row for hero
export const StatRow = ({ stats }) => (
  <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
    {stats.map((s, i) => (
      <Reveal key={s.label} delay={i * 100}>
        <div>
          <div style={{
            fontSize: "1.8rem", fontWeight: 800,
            fontFamily: "Syne, sans-serif",
            background: "linear-gradient(135deg, var(--violet-light), var(--red-light))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            <Counter end={s.value} suffix={s.suffix} />
          </div>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{s.label}</div>
        </div>
      </Reveal>
    ))}
  </div>
);

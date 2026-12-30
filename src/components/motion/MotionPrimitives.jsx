import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1];
export const EASE_SNAPPY = [0.16, 1, 0.3, 1];

/** Scroll-linked entrance animation with optional subtle blur-to-sharp reveal */
export const FadeIn = ({
  children,
  className = '',
  delay = 0,
  duration = 0.6,
  y = 24,
  x = 0,
  scale = 1,
  blur = false,
}) => (
  <motion.div
    initial={{
      opacity: 0,
      y,
      x,
      scale,
      ...(blur ? { filter: 'blur(6px)' } : {}),
    }}
    whileInView={{
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      ...(blur ? { filter: 'blur(0px)' } : {}),
    }}
    viewport={{ once: true, amount: 0.14 }}
    transition={{ duration, delay, ease: EASE_SMOOTH }}
    className={className}
  >
    {children}
  </motion.div>
);

/** Word-by-word masked headline reveal (Apple / Stripe launch style) */
export const SplitTextReveal = ({
  text,
  className = '',
  delay = 0,
  stagger = 0.055,
  as: Tag = 'span',
}) => {
  const words = text.split(' ');
  return (
    <Tag className={`inline-block ${className}`}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-top pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className="inline-block"
              initial={{ y: '112%', opacity: 0, rotate: 2 }}
              animate={{ y: '0%', opacity: 1, rotate: 0 }}
              transition={{
                duration: 0.62,
                delay: delay + idx * stagger,
                ease: EASE_SNAPPY,
              }}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/** Magnetic button/wrapper that subtly leans toward the user's cursor */
export const MagneticButton = ({
  children,
  className = '',
  strength = 0.24,
}) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

/** Soft ambient cursor-following radial glow for desktop fine pointers */
export const CursorGlow = ({
  color = 'rgba(232, 93, 67, 0.14)',
  secondaryColor = 'rgba(46, 196, 182, 0.11)',
  size = 460,
  className = '',
}) => {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 90, damping: 24 });
  const sy = useSpring(y, { stiffness: 90, damping: 24 });
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  const bg = useMotionTemplate`radial-gradient(${size}px circle at ${sx}px ${sy}px, ${color}, ${secondaryColor} 40%, transparent 72%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return undefined;

    const handleMove = (e) => {
      const parent = containerRef.current?.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      setVisible(inside);
      if (inside) {
        x.set(e.clientX - rect.left);
        y.set(e.clientY - rect.top);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [x, y]);

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${className}`}
      style={{
        background: bg,
        opacity: visible ? 1 : 0,
      }}
    />
  );
};

/** Infinite silky marquee ribbon that pauses on hover */
export const MarqueeRibbon = ({ items = [], speed = 34, className = '' }) => {
  const duplicated = [...items, ...items];
  return (
    <div
      className={`relative w-full overflow-hidden select-none group ${className}`}
      style={{
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)',
        maskImage:
          'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)',
      }}
    >
      <div
        className="flex items-center gap-4 w-max marquee-track group-hover:[animation-play-state:paused]"
        style={{
          animationDuration: `${speed}s`,
        }}
      >
        {duplicated.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-surface/90 border border-border-neutral shadow-xs backdrop-blur-sm shrink-0 hover:border-primary/40 hover:-translate-y-0.5 transition-all"
          >
            <span
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ background: item.accent || 'linear-gradient(135deg,#0F4C5C,#2EC4B6)' }}
            >
              <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
            </span>
            <span className="text-sm font-bold text-text-primary whitespace-nowrap">
              {item.label}
            </span>
            {item.tag && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-container text-text-secondary">
                {item.tag}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Container that staggers child StaggerItems */
export const StaggerGrid = ({
  children,
  className = '',
  stagger = 0.075,
  delayChildren = 0.04,
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.12 }}
    variants={{
      hidden: {},
      visible: {
        transition: { staggerChildren: stagger, delayChildren },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 24, scale: 0.96 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.52, ease: EASE_SMOOTH },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

/**
 * Tactile 3D tilt card with soft cursor spotlight sheen.
 */
export const InteractiveCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(232, 93, 67, 0.12)',
  tiltStrength = 6,
}) => {
  const ref = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 24 });
  const [hovered, setHovered] = useState(false);

  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 70%)`;

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseX.set(px);
    mouseY.set(py);
    const nx = (px / rect.width) * 2 - 1;
    const ny = (py / rect.height) * 2 - 1;
    rotateX.set(-ny * tiltStrength);
    rotateY.set(nx * tiltStrength);
  };

  const handleLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 950,
        transformStyle: 'preserve-3d',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          background: spotlight,
          opacity: hovered ? 1 : 0,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};

/** Smooth SVG circular progress ring animated via pathLength on scroll */
export const AnimatedRingProgress = ({
  percent = 94,
  size = 118,
  strokeWidth = 10,
  label = 'Present',
  gradientId = 'cp-ring-grad',
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const radius = (size - strokeWidth) / 2;

  return (
    <div ref={ref} className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F4C5C" />
            <stop offset="52%" stopColor="#2EC4B6" />
            <stop offset="100%" stopColor="#E85D43" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(15, 76, 92, 0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: inView ? percent / 100 : 0 }}
          transition={{ duration: 1.35, ease: EASE_SMOOTH }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-headline text-2xl font-extrabold text-text-primary leading-none tabular-nums">
          <AnimatedCounter value={percent} suffix="%" duration={1350} />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary mt-1">
          {label}
        </span>
      </div>
    </div>
  );
};

/** Smooth count-up number when scrolled into view */
export const AnimatedCounter = ({
  value,
  suffix = '',
  prefix = '',
  duration = 1200,
  className = '',
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};

/** Scroll-linked subtle vertical parallax wrapper */
export const ScrollParallax = ({ children, offset = 36, className = '' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const smoothY = useSpring(y, { stiffness: 120, damping: 24 });

  return (
    <motion.div ref={ref} style={{ y: smoothY }} className={className}>
      {children}
    </motion.div>
  );
};

/** Slim top scroll progress bar in the signature coral → amber → teal gradient */
export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, #0F4C5C 0%, #2EC4B6 38%, #F2A541 72%, #E85D43 100%)',
      }}
    />
  );
};

/** Route transition wrapper */
export const PageTransition = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.34, ease: EASE_SMOOTH }}
    className={`flex-1 flex flex-col w-full ${className}`}
  >
    {children}
  </motion.div>
);

/** Crisp live status dot with expanding ripple ring */
export const PulseDot = ({ color = '#0E9A6A', size = 8 }) => (
  <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
    <span
      className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping"
      style={{ backgroundColor: color }}
    />
    <span
      className="relative inline-flex rounded-full h-full w-full"
      style={{ backgroundColor: color }}
    />
  </span>
);

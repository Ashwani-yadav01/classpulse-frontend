import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AnimatedRingProgress,
  EASE_SMOOTH,
  FadeIn,
  InteractiveCard,
  MagneticButton,
  PulseDot,
} from '../motion/MotionPrimitives';

const INITIAL_WORDS = [
  { text: 'Interactive', count: 14, color: '#0F4C5C', bg: '#DFF1F5' },
  { text: 'Fast', count: 10, color: '#D4472F', bg: '#FFE6DF' },
  { text: 'Engaging', count: 12, color: '#0A6345', bg: '#ECFBF4' },
  { text: 'Clarity', count: 8, color: '#8A5207', bg: '#FEF2DA' },
  { text: 'Live', count: 11, color: '#0F4C5C', bg: '#DFF1F5' },
  { text: 'Fun', count: 7, color: '#D4472F', bg: '#FFE6DF' },
];

const QUICK_WORD_CHIPS = ['Awesome', 'Focus', 'Teamwork', 'Spark'];

const STUDENT_NAMES = [
  { name: 'Aarav Sharma', dept: 'CSE • Yr 3', color: 'from-[#0F4C5C] to-[#2EC4B6]' },
  { name: 'Maya Patel', dept: 'ECE • Yr 2', color: 'from-[#E85D43] to-[#F2845C]' },
  { name: 'Liam Chen', dept: 'AI/ML • Yr 4', color: 'from-[#F2A541] to-[#D98A1A]' },
  { name: 'Sofia Rivera', dept: 'Design • Yr 2', color: 'from-[#0E9A6A] to-[#2EC4B6]' },
  { name: 'Rohan Verma', dept: 'ME • Yr 3', color: 'from-[#0F4C5C] to-[#1A7488]' },
  { name: 'Hannah Kim', dept: 'Data Sci • Yr 1', color: 'from-[#E85D43] to-[#F2A541]' },
];

const LIVE_BARS = [
  { label: 'Mon', value: 68 },
  { label: 'Tue', value: 84 },
  { label: 'Wed', value: 76 },
  { label: 'Thu', value: 96 },
  { label: 'Fri', value: 92 },
];

export const LiveInteractiveShowcase = () => {
  // Interactive Word Cloud state
  const [words, setWords] = useState(INITIAL_WORDS);
  const [wordInput, setWordInput] = useState('');

  // Interactive Random Picker state
  const [spinning, setSpinning] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [winner, setWinner] = useState(null);
  const spinTimerRef = useRef(null);
  const pickerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, []);

  const addWord = (raw) => {
    const clean = raw.trim().slice(0, 18);
    if (!clean) return;
    const palette = [
      { color: '#0F4C5C', bg: '#DFF1F5' },
      { color: '#D4472F', bg: '#FFE6DF' },
      { color: '#0A6345', bg: '#ECFBF4' },
      { color: '#8A5207', bg: '#FEF2DA' },
    ];
    setWords((prev) => {
      const existing = prev.find((w) => w.text.toLowerCase() === clean.toLowerCase());
      if (existing) {
        return prev.map((w) =>
          w.text.toLowerCase() === clean.toLowerCase() ? { ...w, count: Math.min(w.count + 2, 22) } : w
        );
      }
      const style = palette[prev.length % palette.length];
      return [...prev.slice(-11), { text: clean, count: 9, ...style }];
    });
    setWordInput('');
  };

  const handleWordSubmit = (e) => {
    e.preventDefault();
    addWord(wordInput);
  };

  const fireConfetti = () => {
    try {
      const rect = pickerRef.current?.getBoundingClientRect();
      const origin = rect
        ? {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          }
        : { x: 0.5, y: 0.55 };
      confetti({
        particleCount: 55,
        spread: 68,
        startVelocity: 28,
        ticks: 130,
        origin,
        colors: ['#0F4C5C', '#2EC4B6', '#E85D43', '#F2A541', '#FFFFFF'],
        disableForReducedMotion: true,
      });
    } catch {
      // Ignore confetti errors in headless/restricted environments
    }
  };

  const handleSpinPicker = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    const totalTicks = 13 + Math.floor(Math.random() * 4);
    let current = 0;

    const step = () => {
      current++;
      setActiveIdx((prev) => (prev + 1) % STUDENT_NAMES.length);
      if (current < totalTicks) {
        const progress = current / totalTicks;
        const delay = 45 + Math.pow(progress, 2.2) * 160;
        spinTimerRef.current = setTimeout(step, delay);
      } else {
        setSpinning(false);
        setActiveIdx((finalIdx) => {
          setWinner(STUDENT_NAMES[finalIdx]);
          return finalIdx;
        });
        fireConfetti();
      }
    };

    step();
  };

  const selectedStudent = STUDENT_NAMES[activeIdx];

  return (
    <section className="space-y-8">
      <FadeIn blur className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold uppercase tracking-wider">
            <PulseDot color="#E85D43" size={7} />
            Live Playground
          </span>
          <h2 className="font-headline text-3xl sm:text-4xl font-extrabold text-text-primary">
            Feel the <span className="text-gradient-coral">Energy</span> Live
          </h2>
          <p className="text-sm sm:text-base text-text-secondary max-w-xl">
            Don&apos;t just read about it—add a word to the cloud or spin the student picker right here.
          </p>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 1. Interactive Word Cloud (5 cols) */}
        <FadeIn delay={0.05} className="lg:col-span-5">
          <InteractiveCard
            spotlightColor="rgba(46, 196, 182, 0.12)"
            tiltStrength={4}
            className="h-full rounded-3xl bg-surface p-6 border border-border-neutral shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-5"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">cloud</span>
                  Dynamic Word Cloud
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#ECFBF4] text-[#0A6345]">
                  {words.length} terms
                </span>
              </div>
              <h3 className="font-headline text-lg font-bold text-text-primary">
                Describe your ideal classroom
              </h3>
            </div>

            {/* Animated Organic Word Cloud */}
            <div className="flex flex-wrap items-center justify-center gap-2 min-h-[150px] p-4 rounded-2xl bg-surface-container-low/70 border border-border-neutral/70 subtle-dot-grid">
              <AnimatePresence mode="popLayout">
                {words.map((word) => {
                  const fontSize = Math.min(26, Math.max(13, 10 + word.count * 0.95));
                  return (
                    <motion.button
                      key={word.text}
                      layout
                      type="button"
                      onClick={() => addWord(word.text)}
                      initial={{ opacity: 0, scale: 0.4, rotate: -6 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      whileHover={{ scale: 1.12, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      className="px-3 py-1 rounded-full font-headline font-extrabold cursor-pointer shadow-xs transition-shadow hover:shadow-sm"
                      style={{
                        fontSize,
                        color: word.color,
                        backgroundColor: word.bg,
                      }}
                      title="Click to boost this word"
                    >
                      {word.text}
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="space-y-2.5">
              <form onSubmit={handleWordSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  maxLength={18}
                  placeholder="Type a word…"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-surface-container-low border border-border-neutral text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary transition-all"
                />
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#1A7488] text-white text-xs font-bold shadow-xs hover:shadow-sm cursor-pointer shrink-0"
                >
                  Add
                </motion.button>
              </form>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-text-secondary font-medium mr-1">Quick add:</span>
                {QUICK_WORD_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => addWord(chip)}
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-surface-container hover:bg-primary-fixed hover:text-primary text-text-secondary transition-colors cursor-pointer"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>
          </InteractiveCard>
        </FadeIn>

        {/* 2. Interactive Random Student Picker with Confetti (4 cols) */}
        <FadeIn delay={0.12} className="lg:col-span-4">
          <div
            ref={pickerRef}
            className="h-full rounded-3xl bg-stage-gradient text-white p-6 shadow-xl flex flex-col justify-between gap-5 relative overflow-hidden"
          >
            <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-1" />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full opacity-25 pointer-events-none"
              style={{ background: 'radial-gradient(circle, #F2A541 0%, transparent 70%)' }}
            />

            <div className="space-y-1 relative z-10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFD18E] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">shuffle</span>
                Random Student Picker
              </span>
              <h3 className="font-headline text-lg font-bold text-white">
                Fair, exciting cold-calling
              </h3>
            </div>

            {/* Animated Slot Display */}
            <div className="relative z-10 flex flex-col items-center justify-center py-6 px-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md min-h-[156px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedStudent.name}
                  initial={{ y: spinning ? 18 : 10, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: winner ? 1.06 : 1 }}
                  exit={{ y: -18, opacity: 0, scale: 0.9 }}
                  transition={{ duration: spinning ? 0.08 : 0.35, ease: EASE_SMOOTH }}
                  className="text-center space-y-2.5"
                >
                  <div
                    className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${selectedStudent.color} flex items-center justify-center font-headline text-lg font-extrabold text-white shadow-lg ${
                      winner ? 'ring-4 ring-[#F2A541]/60' : ''
                    }`}
                  >
                    {selectedStudent.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="font-headline text-xl font-extrabold text-white tracking-tight">
                      {selectedStudent.name}
                    </p>
                    <p className="text-xs text-white/70 font-medium">{selectedStudent.dept}</p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {winner && !spinning && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F2A541]/25 border border-[#F2A541]/50 text-[#FFE0A6] text-[11px] font-bold"
                >
                  <span className="material-symbols-outlined text-[13px]">celebration</span>
                  Selected!
                </motion.span>
              )}
            </div>

            <div className="relative z-10 flex justify-center">
              <MagneticButton className="w-full" strength={0.14}>
                <button
                  type="button"
                  onClick={handleSpinPicker}
                  disabled={spinning}
                  className="btn-shimmer w-full h-11 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-glow-coral transition-all cursor-pointer disabled:opacity-75"
                >
                  <motion.span
                    animate={spinning ? { rotate: 360 } : { rotate: 0 }}
                    transition={spinning ? { duration: 0.55, repeat: Infinity, ease: 'linear' } : {}}
                    className="material-symbols-outlined text-[19px]"
                  >
                    casino
                  </motion.span>
                  <span>{spinning ? 'Picking…' : winner ? 'Spin Again' : 'Spin Student Picker'}</span>
                </button>
              </MagneticButton>
            </div>
          </div>
        </FadeIn>

        {/* 3. Animated Attendance Ring & Pulse Chart (3 cols) */}
        <FadeIn delay={0.18} className="lg:col-span-3">
          <InteractiveCard
            spotlightColor="rgba(232, 93, 67, 0.1)"
            tiltStrength={4}
            className="h-full rounded-3xl bg-surface p-6 border border-border-neutral shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-5"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-success flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">insights</span>
                Attendance Pulse
              </span>
              <h3 className="font-headline text-lg font-bold text-text-primary">
                Weekly clarity
              </h3>
            </div>

            <div className="flex justify-center py-1">
              <AnimatedRingProgress percent={94} size={126} strokeWidth={11} label="Avg Rate" />
            </div>

            {/* Animated Weekly Bar Sparkline */}
            <div className="grid grid-cols-5 gap-2.5 items-end h-28 pt-3 border-t border-border-neutral/70">
              {LIVE_BARS.map((bar, idx) => (
                <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${Math.round(((bar.value - 45) / 55) * 68)}px` }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.65, delay: 0.08 + idx * 0.06, ease: EASE_SMOOTH }}
                    className="w-full rounded-t-lg shadow-xs"
                    style={{
                      background:
                        bar.value >= 92
                          ? 'linear-gradient(180deg,#E85D43,#F2A541)'
                          : 'linear-gradient(180deg,#0F4C5C,#2EC4B6)',
                    }}
                  />
                  <span className="text-[10px] font-bold text-text-secondary">{bar.label}</span>
                </div>
              ))}
            </div>
          </InteractiveCard>
        </FadeIn>
      </div>
    </section>
  );
};

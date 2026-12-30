import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { TeacherLanding } from '../components/home/TeacherLanding';
import { StudentLanding } from '../components/home/StudentLanding';
import { Spinner } from '../components/common/Feedback';
import { ClassroomPulseScene } from '../components/three/ClassroomPulseScene';
import { FloatingShapesCanvas } from '../components/three/FloatingShapesCanvas';
import { LiveInteractiveShowcase } from '../components/landing/LiveInteractiveShowcase';
import {
  AnimatedCounter,
  CursorGlow,
  EASE_SMOOTH,
  FadeIn,
  InteractiveCard,
  MagneticButton,
  MarqueeRibbon,
  PulseDot,
  SplitTextReveal,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

const INITIAL_POLL_OPTIONS = [
  { id: 'a', label: 'Live polls & quizzes', votes: 68, color: '#E85D43' },
  { id: 'b', label: 'Word clouds & brainstorming', votes: 49, color: '#2EC4B6' },
  { id: 'c', label: 'Instant Q&A discussions', votes: 37, color: '#F2A541' },
];

const MARQUEE_ITEMS = [
  { icon: 'how_to_vote', label: 'Live Opinion Polls', tag: 'Real-Time', accent: 'linear-gradient(135deg,#E85D43,#F2845C)' },
  { icon: 'cloud', label: 'Dynamic Word Clouds', tag: 'Organic', accent: 'linear-gradient(135deg,#F2A541,#D98A1A)' },
  { icon: 'fact_check', label: 'Auto-Graded Quizzes', tag: 'MCQ', accent: 'linear-gradient(135deg,#0F4C5C,#2EC4B6)' },
  { icon: 'qr_code_2', label: 'QR Attendance', tag: '24h Window', accent: 'linear-gradient(135deg,#0E9A6A,#2EC4B6)' },
  { icon: 'shuffle', label: 'Random Student Picker', tag: 'Fair Pool', accent: 'linear-gradient(135deg,#E85D43,#F2A541)' },
  { icon: 'lightbulb', label: 'Brainstorming Boards', tag: 'Sticky Notes', accent: 'linear-gradient(135deg,#D98A1A,#F2A541)' },
  { icon: 'low_priority', label: 'Prioritization Ranking', tag: 'Borda Score', accent: 'linear-gradient(135deg,#0F4C5C,#1A7488)' },
  { icon: 'bolt', label: 'Sub-50ms WebSocket Sync', tag: 'STOMP', accent: 'linear-gradient(135deg,#0E9A6A,#0F4C5C)' },
];

const ACTIVITIES = [
  {
    id: 'mcq',
    category: 'Assess',
    icon: 'fact_check',
    title: 'Multiple Choice Quiz',
    tag: 'Auto-Graded',
    description: 'Run quick knowledge checks with instant percentage bars, timers, and answer key reveals.',
    iconBg: 'bg-[#DFF1F5]',
    iconText: 'text-[#0F4C5C]',
    tagBg: 'bg-[#DFF1F5] text-[#0F4C5C]',
    spotlight: 'rgba(15, 76, 92, 0.12)',
  },
  {
    id: 'poll',
    category: 'Engage',
    icon: 'how_to_vote',
    title: 'Opinion Poll',
    tag: 'Live Consensus',
    description: 'Gauge room sentiment, ethical takes, or pacing confidence with real-time bar animations.',
    iconBg: 'bg-[#FFE6DF]',
    iconText: 'text-[#D4472F]',
    tagBg: 'bg-[#FFE6DF] text-[#9E311D]',
    spotlight: 'rgba(232, 93, 67, 0.13)',
  },
  {
    id: 'wordcloud',
    category: 'Engage',
    icon: 'cloud',
    title: 'Dynamic Word Cloud',
    tag: 'Semantic',
    description: 'Watch keywords bloom live into a frequency-scaled cloud as students submit thoughts.',
    iconBg: 'bg-[#FEF2DA]',
    iconText: 'text-[#C97D16]',
    tagBg: 'bg-[#FEF2DA] text-[#8A5207]',
    spotlight: 'rgba(242, 165, 65, 0.14)',
  },
  {
    id: 'open',
    category: 'Assess',
    icon: 'chat_bubble',
    title: 'Open-Ended Questions',
    tag: 'Deep Thought',
    description: 'Collect rich hypotheses, reflections, and explanations with optional student anonymity.',
    iconBg: 'bg-[#ECFBF4]',
    iconText: 'text-[#0E9A6A]',
    tagBg: 'bg-[#ECFBF4] text-[#0A6345]',
    spotlight: 'rgba(14, 154, 106, 0.12)',
  },
  {
    id: 'picker',
    category: 'Engage',
    icon: 'shuffle',
    title: 'Random Student Picker',
    tag: 'Fair Pool',
    description: 'Energize discussions with a celebratory cold-call spinner that avoids repeat selections.',
    iconBg: 'bg-[#FFE6DF]',
    iconText: 'text-[#E85D43]',
    tagBg: 'bg-[#FFE6DF] text-[#9E311D]',
    spotlight: 'rgba(232, 93, 67, 0.13)',
  },
  {
    id: 'brainstorm',
    category: 'Collaborate',
    icon: 'lightbulb',
    title: 'Brainstorming Board',
    tag: 'Collaborative',
    description: 'Gather sticky-note ideas together for seminar debates, design sprints, and case studies.',
    iconBg: 'bg-[#FEF2DA]',
    iconText: 'text-[#B56E0E]',
    tagBg: 'bg-[#FEF2DA] text-[#8A5207]',
    spotlight: 'rgba(242, 165, 65, 0.14)',
  },
  {
    id: 'ranking',
    category: 'Collaborate',
    icon: 'low_priority',
    title: 'Prioritization & Ranking',
    tag: 'Borda Score',
    description: 'Let students drag or tap to stack-rank priorities with server-computed consensus scores.',
    iconBg: 'bg-[#DFF1F5]',
    iconText: 'text-[#0F4C5C]',
    tagBg: 'bg-[#DFF1F5] text-[#0F4C5C]',
    spotlight: 'rgba(15, 76, 92, 0.12)',
  },
];

const CAPABILITIES = [
  {
    icon: 'sync_alt',
    title: 'Instant Response Sync',
    desc: 'Sub-50ms WebSocket updates cascade live onto your lectern screen without refreshing.',
    accent: 'from-[#0F4C5C] to-[#1A7488]',
  },
  {
    icon: 'qr_code_2',
    title: 'Effortless Room Entry',
    desc: 'Students scan a projected QR code or type a 6-character PIN from any phone or laptop.',
    accent: 'from-[#E85D43] to-[#F2845C]',
  },
  {
    icon: 'insights',
    title: 'Live Clarity Pulse',
    desc: 'Spot misconceptions the moment they appear so you can adjust lesson pacing smoothly.',
    accent: 'from-[#0E9A6A] to-[#2EC4B6]',
  },
  {
    icon: 'devices',
    title: 'Zero Distraction UX',
    desc: 'Battery-friendly mobile interface built solely for answering, voting, and staying engaged.',
    accent: 'from-[#D98A1A] to-[#F2A541]',
  },
];

const WORKFLOW_MODES = {
  teacher: {
    subtitle: 'Run energized lectures in three effortless clicks.',
    steps: [
      {
        num: '01',
        title: 'Launch a room in seconds',
        desc: 'Pick a title and format—ClassPulse generates a unique 6-character PIN and high-contrast QR code.',
        badge: 'Fast Setup',
        color: 'from-[#E85D43] to-[#F2A541]',
      },
      {
        num: '02',
        title: 'Activate any of 7 activities',
        desc: 'Switch between MCQs, live polls, word clouds, rankings, and brainstorming boards seamlessly.',
        badge: 'Full Control',
        color: 'from-[#0F4C5C] to-[#2EC4B6]',
      },
      {
        num: '03',
        title: 'Watch understanding unfold',
        desc: 'Reveal answers on cue, keep responses anonymous if desired, and export attendance cleanly.',
        badge: 'Real-Time',
        color: 'from-[#0E9A6A] to-[#12B886]',
      },
    ],
  },
  student: {
    subtitle: 'Built for instant participation on every phone.',
    steps: [
      {
        num: '01',
        title: 'Scan QR or enter the PIN',
        desc: 'No app downloads or cluttered feeds—jump straight into your lecture room in moments.',
        badge: 'Instant Entry',
        color: 'from-[#2EC4B6] to-[#0F4C5C]',
      },
      {
        num: '02',
        title: 'Share your voice live',
        desc: 'Tap quiz answers, submit keywords, reorder priorities, or post brainstorming notes with ease.',
        badge: 'Touch Ready',
        color: 'from-[#E85D43] to-[#FF8266]',
      },
      {
        num: '03',
        title: 'Track attendance & progress',
        desc: 'Check subject-wise attendance stats and date-by-date lecture logs from one clean portal.',
        badge: 'Always Clear',
        color: 'from-[#F2A541] to-[#D98A1A]',
      },
    ],
  },
};

export const LandingPage = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const [selectedVote, setSelectedVote] = useState(null);
  const [pollOptions, setPollOptions] = useState(INITIAL_POLL_OPTIONS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [workflowRole, setWorkflowRole] = useState('teacher');

  const heroRef = useRef(null);
  const pollCardRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const sceneY = useTransform(heroScroll, [0, 1], [0, 95]);
  const sceneScale = useTransform(heroScroll, [0, 1], [1, 1.09]);
  const copyY = useTransform(heroScroll, [0, 1], [0, 42]);
  const copyOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);
  const cardY = useTransform(heroScroll, [0, 1], [0, -34]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size={34} />
      </div>
    );
  }

  if (isAuthenticated && user?.role === 'TEACHER') {
    return <TeacherLanding user={user} />;
  }

  if (isAuthenticated && user?.role === 'STUDENT') {
    return <StudentLanding user={user} />;
  }

  const totalVotes = pollOptions.reduce((sum, opt) => sum + opt.votes, 0);

  const handleDemoVote = (id) => {
    const firstVote = selectedVote === null;
    setPollOptions((prev) =>
      prev.map((opt) => {
        if (opt.id === selectedVote) {
          return opt.id === id ? opt : { ...opt, votes: Math.max(0, opt.votes - 1) };
        }
        if (opt.id === id) {
          return { ...opt, votes: opt.votes + 1 };
        }
        return opt;
      })
    );
    setSelectedVote(id);

    if (firstVote) {
      try {
        const rect = pollCardRef.current?.getBoundingClientRect();
        const origin = rect
          ? {
              x: (rect.left + rect.width / 2) / window.innerWidth,
              y: (rect.top + rect.height / 2) / window.innerHeight,
            }
          : { x: 0.72, y: 0.45 };
        confetti({
          particleCount: 36,
          spread: 56,
          startVelocity: 22,
          ticks: 100,
          origin,
          colors: ['#2EC4B6', '#E85D43', '#F2A541', '#FFFFFF'],
          disableForReducedMotion: true,
        });
      } catch {
        // Ignore confetti errors in restricted environments
      }
    }
  };

  const filteredActivities =
    activeCategory === 'All'
      ? ACTIVITIES
      : ACTIVITIES.filter((item) => item.category === activeCategory);

  const workflow = WORKFLOW_MODES[workflowRole];

  return (
    <div className="w-full bg-warm-mesh">
      {/* 1. FULL-BLEED INTERACTIVE 3D HERO STAGE WITH SCROLL PARALLAX */}
      <section
        ref={heroRef}
        className="relative w-full bg-stage-gradient text-white overflow-hidden -mt-[68px] pt-[68px]"
      >
        <div className="absolute inset-0 subtle-dark-grid opacity-55 pointer-events-none" />
        <CursorGlow
          color="rgba(232, 93, 67, 0.16)"
          secondaryColor="rgba(46, 196, 182, 0.13)"
          size={520}
          className="z-[2]"
        />

        {/* Scroll-parallaxed Three.js 3D Constellation */}
        <motion.div
          style={{ y: sceneY, scale: sceneScale }}
          className="absolute inset-0 w-full h-full z-0 will-change-transform"
        >
          <ClassroomPulseScene
            offsetX={1.65}
            nodeCount={30}
            particleCount={260}
            className="w-full h-full opacity-95"
          />
        </motion.div>

        {/* Soft vignette for crisp text readability on the left */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              'linear-gradient(95deg, rgba(7,29,36,0.88) 0%, rgba(7,29,36,0.58) 44%, rgba(7,29,36,0.18) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-28 sm:pt-16 sm:pb-32 lg:pt-20 lg:pb-36">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Left Copy with Scroll Parallax + SplitTextReveal */}
            <motion.div
              style={{ y: copyY, opacity: copyOpacity }}
              className="lg:col-span-7 space-y-6 will-change-transform"
            >
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: EASE_SMOOTH }}
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-[#B6ECE8]"
              >
                <PulseDot color="#2EC4B6" size={8} />
                <span>Interactive Live Classroom Platform</span>
              </motion.div>

              <h1 className="font-headline text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-white tracking-tight leading-[1.09]">
                <SplitTextReveal text="Turn Every Lecture into" delay={0.08} stagger={0.06} />
                <span className="block mt-1">
                  <motion.span
                    initial={{ opacity: 0, y: 36, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.72, delay: 0.34, ease: EASE_SMOOTH }}
                    className="inline-block text-gradient-coral"
                  >
                    Active Dialogue
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.42, ease: EASE_SMOOTH }}
                className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl"
              >
                Launch real-time polls, quizzes, word clouds, and attendance tracking in seconds. Built for effortless participation on every screen—from lecture halls to student phones.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.52, ease: EASE_SMOOTH }}
                className="flex flex-col sm:flex-row gap-3.5 pt-1"
              >
                <MagneticButton>
                  <Link
                    to="/teacher"
                    className="btn-shimmer h-13 px-7 rounded-2xl bg-gradient-to-r from-[#F06C52] via-[#E85D43] to-[#EE7B4D] hover:from-[#E85D43] hover:to-[#D4472F] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_12px_30px_-8px_rgba(232,93,67,0.65)] transition-all"
                  >
                    <span>Get Started Free</span>
                    <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                  </Link>
                </MagneticButton>
                <MagneticButton>
                  <Link
                    to="/join"
                    className="h-13 px-7 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/22 backdrop-blur-md text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all"
                  >
                    <span className="material-symbols-outlined text-[#FFB39E] text-[19px]">pin</span>
                    <span>Join as Student</span>
                  </Link>
                </MagneticButton>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.65 }}
                className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs font-semibold text-white/75"
              >
                {[
                  'Instant 6-digit PIN & QR',
                  '7 live activity modes',
                  'Sub-50ms WebSocket sync',
                ].map((label) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#2EC4B6] text-[16px]">
                      check_circle
                    </span>
                    {label}
                  </span>
                ))}
              </motion.div>
            </motion.div>

            {/* Hero Right: Live Interactive Mini Poll Card with Opposing Parallax */}
            <motion.div
              ref={pollCardRef}
              style={{ y: cardY }}
              initial={{ opacity: 0, y: 34, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.78, delay: 0.3, ease: EASE_SMOOTH }}
              className="lg:col-span-5 will-change-transform"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                className="glass-dark rounded-3xl p-5 sm:p-6 space-y-4 relative overflow-hidden"
              >
                <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-[3px]" />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <PulseDot color="#2EC4B6" size={8} />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#95E7DF]">
                      Try Live Poll
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-mono text-[11px] font-bold text-[#FFD18E] tracking-widest">
                    PIN: CS204X
                  </span>
                </div>

                <div>
                  <h2 className="font-headline text-lg font-bold text-white leading-snug">
                    What keeps students most engaged in a lecture?
                  </h2>
                  <p className="text-xs text-white/60 mt-1">
                    Click an option to watch live results animate.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {pollOptions.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    const isPicked = selectedVote === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileHover={{ scale: 1.015, x: 2 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleDemoVote(opt.id)}
                        className={`relative w-full text-left rounded-xl p-3 overflow-hidden border transition-all cursor-pointer ${
                          isPicked
                            ? 'border-[#FF997A]/80 bg-white/14 shadow-[0_0_22px_-6px_rgba(232,93,67,0.5)]'
                            : 'border-white/12 bg-white/6 hover:bg-white/12 hover:border-white/25'
                        }`}
                      >
                        <motion.div
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: 'spring', stiffness: 110, damping: 18 }}
                          className="absolute inset-y-0 left-0 opacity-30 rounded-xl"
                          style={{ backgroundColor: opt.color }}
                        />
                        <div className="relative z-10 flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-white flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: opt.color }}
                            />
                            {opt.label}
                            {isPicked && (
                              <motion.span
                                initial={{ scale: 0, rotate: -40 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                                className="material-symbols-outlined text-[15px] text-[#FF997A]"
                              >
                                check_circle
                              </motion.span>
                            )}
                          </span>
                          <span className="font-mono text-xs font-bold text-white/90 tabular-nums shrink-0">
                            {pct}%
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-white/65">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="material-symbols-outlined text-[14px] text-[#2EC4B6]">
                      groups
                    </span>
                    <strong className="text-white tabular-nums">{totalVotes}</strong> live responses
                  </span>
                  <span className="font-semibold text-[#FF997A]">
                    {selectedVote ? 'Vote recorded!' : 'Interactive demo'}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll-Down Cue Indicator */}
        <motion.a
          href="#playground"
          aria-label="Scroll to explore"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="hidden sm:flex flex-col items-center gap-1.5 absolute bottom-20 lg:bottom-24 left-1/2 -translate-x-1/2 z-20 !text-white/70 hover:!text-white transition-colors"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Explore</span>
          <div className="w-5 h-8 rounded-full border border-white/30 flex justify-center pt-1.5">
            <motion.span
              animate={{ y: [0, 9, 0], opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1 h-1.5 rounded-full bg-[#2EC4B6]"
            />
          </div>
        </motion.a>

        {/* Soft bottom wave separator */}
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 left-0 w-full h-10 sm:h-14 z-10 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 32C240 72 480 0 720 26C960 52 1200 10 1440 36V72H0V32Z"
            fill="#FAF8F4"
          />
        </svg>
      </section>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-24 lg:space-y-28 pb-16">
        {/* 2. FLOATING METRICS BAR */}
        <FadeIn className="-mt-10 sm:-mt-12 relative z-20">
          <div className="glass-card rounded-3xl p-5 sm:p-7 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 relative overflow-hidden">
            <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-[3px]" />
            {[
              { value: 50, prefix: '<', suffix: 'ms', label: 'Real-time sync latency', color: 'text-[#0F4C5C]' },
              { value: 7, suffix: '', label: 'Interactive activity types', color: 'text-[#E85D43]' },
              { value: 500, suffix: '+', label: 'Seats per live auditorium', color: 'text-[#0E9A6A]' },
              { value: 0, suffix: '', label: 'App installs required', color: 'text-[#C97D16]' },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center lg:items-start text-center lg:text-left ${
                  idx > 0 ? 'lg:border-l lg:border-border-neutral/80 lg:pl-6' : ''
                }`}
              >
                <span className={`font-headline text-3xl sm:text-4xl font-extrabold tabular-nums ${stat.color}`}>
                  <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                </span>
                <span className="text-xs sm:text-sm font-medium text-text-secondary mt-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* 2.5 INFINITE KINETIC FEATURE MARQUEE */}
        <FadeIn className="-mt-8">
          <MarqueeRibbon items={MARQUEE_ITEMS} speed={32} />
        </FadeIn>

        {/* 2.8 LIVE INTERACTIVE PLAYGROUND (Word Cloud + Confetti Picker + SVG Ring) */}
        <div id="playground" className="scroll-mt-24">
          <LiveInteractiveShowcase />
        </div>

        {/* 3. INTERACTIVE 7 ACTIVITIES SHOWCASE */}
        <section id="activities" className="space-y-8 scroll-mt-24">
          <FadeIn blur className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-[#9E311D] text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                Pedagogical Toolset
              </span>
              <h2 className="font-headline text-3xl sm:text-4xl font-extrabold text-text-primary">
                7 Ways to <span className="text-gradient-teal">Engage Minds</span>
              </h2>
              <p className="text-sm sm:text-base text-text-secondary max-w-xl">
                Switch seamlessly between assessments, polls, word clouds, and brainstorming during any lecture.
              </p>
            </div>

            {/* Animated Filter Tabs */}
            <div className="inline-flex self-start md:self-auto items-center gap-1 p-1.5 rounded-2xl bg-surface-container border border-border-neutral">
              {['All', 'Assess', 'Engage', 'Collaborate'].map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activity-filter-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#1A7488] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </FadeIn>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredActivities.map((act) => (
                <motion.div
                  key={act.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                >
                  <InteractiveCard
                    spotlightColor={act.spotlight}
                    className="h-full rounded-2xl bg-surface p-5 border border-border-neutral shadow-sm hover:shadow-md hover:border-primary/25 transition-all"
                  >
                    <div className="flex flex-col h-full gap-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`w-12 h-12 rounded-2xl ${act.iconBg} ${act.iconText} flex items-center justify-center shadow-xs`}>
                          <span className="material-symbols-outlined text-[25px]">{act.icon}</span>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${act.tagBg}`}>
                          {act.tag}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-headline text-base font-bold text-text-primary">
                          {act.title}
                        </h3>
                        <p className="text-sm text-text-secondary leading-relaxed">
                          {act.description}
                        </p>
                      </div>
                    </div>
                  </InteractiveCard>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Balanced 2-col Action Card when showing all 7 activities */}
            {activeCategory === 'All' && (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="sm:col-span-2 lg:col-span-2"
              >
                <div className="h-full rounded-2xl bg-stage-gradient text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-md overflow-hidden relative">
                  <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-[3px]" />
                  <div
                    aria-hidden="true"
                    className="absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-25 pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #E85D43 0%, transparent 70%)' }}
                  />
                  <div className="relative z-10 space-y-1.5 max-w-md">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#95E7DF]">
                      <PulseDot color="#2EC4B6" size={6} />
                      One Unified Deck
                    </span>
                    <h3 className="font-headline text-xl font-extrabold text-white">
                      Run all 7 activities in a single live room
                    </h3>
                    <p className="text-sm text-white/75 leading-relaxed">
                      Switch seamlessly between quizzes, polls, word clouds, and rankings without switching tabs or losing students.
                    </p>
                  </div>
                  <MagneticButton className="relative z-10 shrink-0">
                    <Link
                      to="/teacher"
                      className="btn-shimmer h-11 px-6 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-glow-coral transition-all whitespace-nowrap"
                    >
                      <span>Launch a Room</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </Link>
                  </MagneticButton>
                </div>
              </motion.div>
            )}
          </motion.div>
        </section>

        {/* 4. INTERACTIVE WORKFLOW SWITCHER (Teacher <-> Student) */}
        <section id="how-it-works" className="space-y-8 scroll-mt-24">
          <FadeIn blur className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[14px]">route</span>
              Simple Flow
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl font-extrabold text-text-primary">
              How ClassPulse Works
            </h2>
            <p className="text-sm sm:text-base text-text-secondary">
              Designed from the ground up to feel effortless for both educators and students.
            </p>

            {/* Role Toggle */}
            <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-surface-container border border-border-neutral mt-2">
              {[
                { key: 'teacher', label: 'For Teachers', icon: 'school' },
                { key: 'student', label: 'For Students', icon: 'person' },
              ].map((tab) => {
                const active = workflowRole === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setWorkflowRole(tab.key)}
                    className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workflow-role-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] shadow-glow-coral"
                      />
                    )}
                    <span className="material-symbols-outlined text-[17px] relative z-10">{tab.icon}</span>
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </FadeIn>

          <AnimatePresence mode="wait">
            <motion.div
              key={workflowRole}
              initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.36, ease: EASE_SMOOTH }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {workflow.steps.map((step) => (
                <InteractiveCard
                  key={step.num}
                  spotlightColor="rgba(15, 76, 92, 0.08)"
                  className="rounded-3xl bg-surface p-7 border border-border-neutral shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} text-white font-headline text-base font-extrabold flex items-center justify-center shadow-sm`}
                      >
                        {step.num}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-surface-container text-text-secondary">
                        {step.badge}
                      </span>
                    </div>
                    <h3 className="font-headline text-xl font-bold text-text-primary">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </InteractiveCard>
              ))}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 5. CAPABILITIES GRID */}
        <section className="space-y-8">
          <FadeIn blur className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-primary font-bold">
              Engineered For Real Rooms
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
              Built for 20-Person Seminars to 500-Seat Auditoriums
            </h2>
          </FadeIn>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITIES.map((cap) => (
              <StaggerItem key={cap.title}>
                <InteractiveCard
                  className="h-full rounded-2xl bg-surface p-6 border border-border-neutral shadow-sm hover:shadow-md transition-all"
                  spotlightColor="rgba(46, 196, 182, 0.12)"
                >
                  <div className="space-y-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cap.accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <span className="material-symbols-outlined text-[24px]">{cap.icon}</span>
                    </div>
                    <h3 className="font-headline text-base font-bold text-text-primary">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {cap.desc}
                    </p>
                  </div>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* 6. DRAMATIC 3D CTA BANNER */}
        <FadeIn>
          <section className="relative rounded-[2rem] bg-stage-gradient text-white p-8 sm:p-12 lg:p-14 shadow-xl overflow-hidden">
            <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-1 z-20" />
            <CursorGlow
              color="rgba(232, 93, 67, 0.18)"
              secondaryColor="rgba(46, 196, 182, 0.14)"
              size={440}
              className="z-[2]"
            />
            <FloatingShapesCanvas theme="dark" shapeCount={6} className="absolute inset-0 z-0 opacity-60" />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[1] pointer-events-none"
              style={{
                background:
                  'linear-gradient(95deg, rgba(7,29,36,0.82) 0%, rgba(7,29,36,0.58) 55%, rgba(7,29,36,0.22) 100%)',
              }}
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="space-y-3.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/18 text-xs font-semibold tracking-wide text-[#FFE0A6]">
                  <span className="material-symbols-outlined text-[15px]">school</span>
                  <span>Free for Individual Educators</span>
                </div>
                <h2 className="font-headline text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  Bring Your Next Lecture to{' '}
                  <span className="text-gradient-coral">Life Today</span>
                </h2>
                <p className="text-base text-white/80 max-w-xl">
                  Launch your first interactive room in less than a minute. Works alongside PowerPoint, Keynote, and Google Slides.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <MagneticButton>
                  <Link
                    to="/teacher"
                    className="btn-shimmer h-13 px-8 rounded-2xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white font-bold text-base shadow-[0_12px_28px_-6px_rgba(232,93,67,0.6)] flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Create Free Session</span>
                    <span className="material-symbols-outlined text-[20px]">bolt</span>
                  </Link>
                </MagneticButton>
                <Link
                  to="/join"
                  className="h-11 px-6 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 !text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Have a PIN? Join Room</span>
                </Link>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 7. MODERN FOOTER */}
        <footer className="pt-10 border-t border-border-neutral space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Product</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a className="hover:text-primary transition-colors" href="#activities">Live Activities</a></li>
                <li><a className="hover:text-primary transition-colors" href="#playground">Live Playground</a></li>
                <li><a className="hover:text-primary transition-colors" href="#how-it-works">How It Works</a></li>
                <li><Link className="hover:text-primary transition-colors" to="/join">Student Join</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Pedagogy</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a className="hover:text-primary transition-colors" href="#activities">Active Learning</a></li>
                <li><a className="hover:text-primary transition-colors" href="#activities">Formative Checks</a></li>
                <li><a className="hover:text-primary transition-colors" href="#playground">Word Clouds</a></li>
                <li><a className="hover:text-primary transition-colors" href="#activities">Brainstorming</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Workspaces</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><Link className="hover:text-primary transition-colors" to="/teacher">Teacher Portal</Link></li>
                <li><Link className="hover:text-primary transition-colors" to="/register">Create Account</Link></li>
                <li><Link className="hover:text-primary transition-colors" to="/teacher/attendance">Attendance</Link></li>
                <li><Link className="hover:text-primary transition-colors" to="/teacher/picker">Quick Picker</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Trust &amp; Security</span>
              <ul className="space-y-2 text-sm">
                <li><span className="text-success font-semibold">Role-Based Access</span></li>
                <li><span className="text-success font-semibold">Token-Secured Rooms</span></li>
                <li><span className="text-success font-semibold">Low-Latency Sync</span></li>
                <li><span className="text-success font-semibold">Mobile-First UX</span></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-border-neutral/70 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#F06C52] to-[#E85D43] text-white">
                <span className="material-symbols-outlined text-[14px]">sensors</span>
              </span>
              <p className="font-medium text-text-primary">© {new Date().getFullYear()} ClassPulse Academic. Crafted for active learning.</p>
            </div>
            <div className="flex gap-4">
              <a className="hover:text-primary transition-colors" href="#activities">Overview</a>
              <Link className="hover:text-primary transition-colors" to="/login">Portal</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

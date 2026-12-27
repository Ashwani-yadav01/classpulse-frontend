import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TeacherLanding } from '../components/home/TeacherLanding';
import { StudentLanding } from '../components/home/StudentLanding';
import { Spinner } from '../components/common/Feedback';

export const LandingPage = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size={32} />
      </div>
    );
  }

  if (isAuthenticated && user?.role === 'TEACHER') {
    return <TeacherLanding user={user} />;
  }

  if (isAuthenticated && user?.role === 'STUDENT') {
    return <StudentLanding user={user} />;
  }

  return (
    <div className="w-full bg-background-primary">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-16 space-y-16 sm:space-y-20 lg:space-y-28">

        {/* 1. Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headline, Pitch, Actions */}
          <div className="lg:col-span-7 min-w-0 flex flex-col space-y-5 sm:space-y-6 text-left">
            {/* Eyebrow Pill */}
            <div className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant shadow-xs">
              <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                bolt
              </span>
              <span className="text-xs tracking-wider uppercase font-bold">
                Interactive Classroom Engagement
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-headline text-3xl sm:text-4xl md:text-5xl font-extrabold text-text-primary tracking-tight leading-[1.15]">
              Turn Every Lecture into{' '}
              <span className="text-primary-container">Active Dialogue</span>
            </h1>

            {/* Subtitle */}
            <p className="font-body text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl">
              Empower students to participate in real-time polls, word clouds, quizzes, and live thinking—without app installs, accounts, or friction.
            </p>

            {/* Dual Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/teacher"
                className="h-12 px-7 rounded-xl bg-primary-container hover:bg-secondary text-on-primary font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
              >
                <span>Get Started Free</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <Link
                to="/join"
                className="h-12 px-7 rounded-xl bg-surface hover:bg-surface-container border border-border-neutral text-text-primary font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined text-primary-container text-[18px]">pin</span>
                <span>Join as Student</span>
              </Link>
            </div>

            {/* Trust Metrics */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-text-secondary">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-success text-[16px]">check_circle</span>
                Zero student accounts
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-success text-[16px]">check_circle</span>
                Instant 6-digit PIN &amp; QR
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-success text-[16px]">check_circle</span>
                Sub-50ms live sync
              </span>
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-2xl border border-border-neutral bg-surface p-6 sm:p-8 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
              A simple classroom flow
            </span>
            <h2 className="mt-2 font-headline text-2xl font-bold text-text-primary">
              From question to understanding
            </h2>
            <ol className="mt-6 space-y-5">
              <li className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-sm font-bold text-primary">1</span>
                <div>
                  <h3 className="font-bold text-text-primary">Choose an activity</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">Start a poll, quiz, word cloud, or another classroom prompt.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-sm font-bold text-secondary">2</span>
                <div>
                  <h3 className="font-bold text-text-primary">Bring everyone in</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">Students join the session with its PIN or QR code.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed text-sm font-bold text-tertiary">3</span>
                <div>
                  <h3 className="font-bold text-text-primary">Respond and adapt</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">See responses live and use them to guide the lesson.</p>
                </div>
              </li>
            </ol>
          </aside>

        </section>

        {/* 2. Platform Capabilities (4 Micro-Cards) */}
        <section className="space-y-6">
          <div className="space-y-1.5 text-left">
            <span className="text-xs uppercase tracking-wider text-primary-container font-bold">
              Engineered For Lecturers
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-text-primary">
              Effortless In-Room Participation
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Card 1 */}
            <div className="rounded-2xl bg-surface p-5 shadow-sm space-y-3 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">sync_alt</span>
              </div>
              <h3 className="font-headline text-base font-bold text-text-primary">
                Instant Response Sync
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Sub-50 millisecond updates cascade straight to your lectern screen with no manual refresh cycles.
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl bg-surface p-5 shadow-sm space-y-3 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">qr_code_2</span>
              </div>
              <h3 className="font-headline text-base font-bold text-text-primary">
                Zero Student Accounts
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Audience joins via camera QR or lightweight 6-digit PIN. No forgotten passwords or app store delays.
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl bg-surface p-5 shadow-sm space-y-3 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center text-tertiary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">insights</span>
              </div>
              <h3 className="font-headline text-base font-bold text-text-primary">
                Live Pulse &amp; Metrics
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Detect confusion hotspots instantaneously so you can pivot lecture pace before misconceptions settle.
              </p>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl bg-surface p-5 shadow-sm space-y-3 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shadow-xs">
                <span className="material-symbols-outlined text-[24px]">phone_iphone</span>
              </div>
              <h3 className="font-headline text-base font-bold text-text-primary">
                Zero Distraction UX
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                A focused, battery-friendly mobile viewport designed solely for answers, opinions, and clarity checks.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Interactive Classroom Activities Grid (7 Activities) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5 text-left">
              <span className="text-xs uppercase tracking-wider text-secondary font-bold">
                Pedagogical Toolset
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-text-primary">
                7 Ways to Engage Minds
              </h2>
            </div>
            <span className="self-start sm:self-auto text-xs font-bold text-text-secondary px-3 py-1 rounded-full bg-surface-container border border-border-neutral">
              All Included Free
            </span>
          </div>

          {/* Activities Grid (Responsive 1/2/3 columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Activity 1 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">fact_check</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Multiple Choice Quiz
                  </h4>
                  <span className="text-[11px] font-bold text-primary shrink-0">Auto-Graded</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Knowledge checks with immediate reveal timers &amp; answers.
                </p>
              </div>
            </div>

            {/* Activity 2 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">how_to_vote</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Opinion Poll
                  </h4>
                  <span className="text-[11px] font-bold text-secondary shrink-0">Consensus</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Gather sentiments, ethical perspectives, or room readiness.
                </p>
              </div>
            </div>

            {/* Activity 3 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">cloud</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Live Word Cloud
                  </h4>
                  <span className="text-[11px] font-bold text-tertiary shrink-0">Semantic</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Dynamic frequency map rendered in organic earthen pigments.
                </p>
              </div>
            </div>

            {/* Activity 4 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant shadow-xs">
                <span className="material-symbols-outlined text-[24px]">chat</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Open-Ended Questions
                  </h4>
                  <span className="text-[11px] font-bold text-text-secondary shrink-0">Deep Thought</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Long-form arguments, hypothesis building, and reflection.
                </p>
              </div>
            </div>

            {/* Activity 5 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-primary-fixed-dim/50 flex items-center justify-center text-primary-container shadow-xs">
                <span className="material-symbols-outlined text-[24px]">shuffle</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Random Student Picker
                  </h4>
                  <span className="text-[11px] font-bold text-primary-container shrink-0">Fair Pool</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Warm cold-calling spinner with fairness fatigue prevention.
                </p>
              </div>
            </div>

            {/* Activity 6 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-secondary-fixed/60 flex items-center justify-center text-secondary shadow-xs">
                <span className="material-symbols-outlined text-[24px]">lightbulb</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Live Brainstorming
                  </h4>
                  <span className="text-[11px] font-bold text-secondary shrink-0">Collaborative</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Clustered sticky boards for seminar debate and project ideation.
                </p>
              </div>
            </div>

            {/* Activity 7 */}
            <div className="rounded-2xl bg-surface p-4 shadow-sm flex items-start gap-3.5 border border-border-neutral hover:border-primary/40 transition-all sm:col-span-2 lg:col-span-1">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-surface-container flex items-center justify-center text-on-surface shadow-xs">
                <span className="material-symbols-outlined text-[24px]">low_priority</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-headline text-sm font-bold text-text-primary truncate">
                    Prioritization &amp; Ranking
                  </h4>
                  <span className="text-[11px] font-bold text-text-secondary shrink-0">Decisions</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Students stack-rank syllabus concepts or case study priorities.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. How It Works (3-Step Timeline) */}
        <section className="space-y-6">
          <div className="space-y-1.5 text-left">
            <span className="text-xs uppercase tracking-wider text-primary-container font-bold">
              Simplicity First
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-text-primary">
              How ClassPulse Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="rounded-2xl bg-surface p-6 shadow-sm space-y-3 border border-border-neutral relative">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-base shadow-xs">
                1
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-lg font-bold text-text-primary">
                  Launch in 10 Seconds
                </h3>
                <span className="text-xs font-bold text-primary">Fast Setup</span>
              </div>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Pick from your saved question deck or trigger an impromptu pulse question straight from your browser or slide remote.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl bg-surface p-6 shadow-sm space-y-3 border border-border-neutral relative">
              <div className="w-10 h-10 rounded-full bg-surface-container text-text-primary flex items-center justify-center font-bold text-base border border-border-neutral shadow-xs">
                2
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-lg font-bold text-text-primary">
                  Students Scan or PIN
                </h3>
                <span className="text-xs text-text-secondary">Zero Friction</span>
              </div>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Project the high-contrast terracotta QR code or shout the 6-digit session pin. 150+ students join simultaneously in moments.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl bg-surface p-6 shadow-sm space-y-3 border border-border-neutral relative">
              <div className="w-10 h-10 rounded-full bg-surface-container text-text-primary flex items-center justify-center font-bold text-base border border-border-neutral shadow-xs">
                3
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-lg font-bold text-text-primary">
                  Answers Cascade Live
                </h3>
                <span className="text-xs font-bold text-success">Real-time</span>
              </div>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Watch collective intelligence materialize. Discuss outliers, clarify ambiguous equations, and spark spontaneous debate.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Classroom scale */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Auditorium Card */}
          <div className="lg:col-span-5 min-w-0 rounded-2xl bg-surface overflow-hidden shadow-sm border border-border-neutral flex flex-col">
            <div className="relative w-full h-44 bg-surface-container flex items-center justify-center overflow-hidden shrink-0">
              <div className="text-center p-4 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center mx-auto shadow-sm">
                  <span className="material-symbols-outlined text-[28px]">meeting_room</span>
                </div>
                <span className="text-xs uppercase tracking-wider text-primary font-bold block">
                  Auditorium &amp; Seminar Ready
                </span>
              </div>
            </div>
            <div className="p-6 space-y-2 flex-1 flex flex-col justify-center">
              <span className="text-xs text-primary-container font-bold uppercase tracking-wider">
                Campus Tested
              </span>
              <h3 className="font-headline text-xl font-bold text-text-primary">
                Built for 20-Person Seminars to 500-Seat Auditoriums
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">
                Adaptive layouts ensure every student feels heard, whether they sit in row one or the back corner of the theater.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-7 rounded-2xl border border-border-neutral bg-surface-container p-6 sm:p-8 flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
              Make every response useful
            </span>
            <h3 className="mt-2 font-headline text-2xl font-bold text-text-primary">
              Know when to pause, explain, or move forward.
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
              Live answers give you a quick read on what the room understands, so you can address confusion while the lesson is still in progress.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Polls', 'Quizzes', 'Word clouds', 'Open questions'].map((activity) => (
                <span key={activity} className="rounded-full border border-border-neutral bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary">
                  {activity}
                </span>
              ))}
            </div>
          </aside>

        </section>

        {/* 6. Final Warm CTA Banner */}
        <section className="rounded-3xl bg-primary-container text-on-primary p-8 sm:p-12 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-on-primary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-on-primary/15 text-xs font-semibold tracking-wide">
                <span className="material-symbols-outlined text-[14px]">school</span>
                <span>No Credit Card Required</span>
              </div>
              <h2 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-on-primary leading-tight">
                Bring Your Next Lecture to Life Today
              </h2>
              <p className="font-body text-base text-on-primary/90">
                Launch your first room in less than a minute. Free for individual educators forever.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Link
                to="/teacher"
                className="h-13 px-8 rounded-xl bg-surface hover:bg-surface-container-low text-primary font-bold text-base shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <span>Create My Free Session</span>
                <span className="material-symbols-outlined text-[20px]">bolt</span>
              </Link>
              <p className="text-center text-xs text-on-primary/80">
                Works seamlessly with PowerPoint, Keynote &amp; Google Slides
              </p>
            </div>
          </div>
        </section>

        {/* 7. Footer */}
        <footer className="pt-10 border-t border-border-neutral/60 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Product</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a className="hover:text-primary transition-colors" href="#">Live Activities</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Slide Integrations</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Educator Pricing</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Privacy &amp; FERPA</a></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Pedagogy</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a className="hover:text-primary transition-colors" href="#">Active Learning</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Formative Checks</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Word Clouds in STEM</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Case Studies</a></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Community</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><a className="hover:text-primary transition-colors" href="#">Pedagogy Guides</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">System Status</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Support Desk</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Educator Forum</a></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-text-primary">Security</span>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li><span className="text-success font-medium">FERPA Compliant</span></li>
                <li><span className="text-success font-medium">Zero Student Storage</span></li>
                <li><span className="text-success font-medium">TLS 1.3 Encryption</span></li>
                <li><span className="text-success font-medium">SOC2 Type II</span></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-border-neutral/60 text-xs text-text-secondary">
            <p>© 2026 ClassPulse Academic. Crafted for active learning.</p>
            <div className="flex gap-4">
              <a className="hover:text-text-primary transition-colors" href="#">Terms of Service</a>
              <a className="hover:text-text-primary transition-colors" href="#">Privacy Policy</a>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
};



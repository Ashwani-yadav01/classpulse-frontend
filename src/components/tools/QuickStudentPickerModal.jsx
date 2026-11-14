import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';

const STORAGE_KEY = 'classpulse_quick_picker_roster';
const SAMPLE_STUDENTS = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Katherine Johnson',
  'Tim Berners-Lee',
  'Margaret Hamilton',
  'Linus Torvalds',
  'Claude Shannon',
  'Dennis Ritchie',
  'Barbara Liskov',
];

/**
 * Intelligent parser for rosters copied from Word, Excel, CSV, or plain text.
 */
export const parseStudentNames = (rawText) => {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split(/\r?\n/);
  const names = [];

  for (let line of lines) {
    let trimmed = line.trim();
    if (!trimmed) continue;

    // Excel multi-column copy paste (separated by tabs \t)
    if (trimmed.includes('\t')) {
      const parts = trimmed.split('\t').map((p) => p.trim()).filter(Boolean);
      // Pick the part that looks like a student name (not pure digits or email)
      const namePart = parts.find((p) => !p.includes('@') && !/^\d+$/.test(p)) || parts[0];
      if (namePart) trimmed = namePart;
    }

    // Strip leading numbers/bullets like "1. ", "1) ", "#1 ", "• ", "- ", "* "
    trimmed = trimmed.replace(/^([#]?\d+[\.\)\-:]\s*|[•\*\-]\s*)/, '').trim();

    // If single line with comma-separated names
    if (lines.length === 1 && trimmed.includes(',')) {
      const commaNames = trimmed
        .split(',')
        .map((n) => n.replace(/^([#]?\d+[\.\)\-:]\s*|[•\*\-]\s*)/, '').trim())
        .filter(Boolean);
      names.push(...commaNames);
      continue;
    }

    if (trimmed.length > 0) {
      names.push(trimmed);
    }
  }

  // Deduplicate while preserving order
  return Array.from(new Set(names));
};

export const QuickStudentPickerModal = ({ isOpen, onClose }) => {
  // Load saved roster or fallback to samples
  const [allStudents, setAllStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      // ignore
    }
    return SAMPLE_STUDENTS;
  });

  const [remainingStudents, setRemainingStudents] = useState(allStudents);
  const [history, setHistory] = useState([]);
  const [pasteInput, setPasteInput] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Animation States
  const [isRolling, setIsRolling] = useState(false);
  const [currentDisplayName, setCurrentDisplayName] = useState(null);
  const [winner, setWinner] = useState(null);

  const audioCtxRef = useRef(null);

  // Sync remaining students when allStudents changes
  useEffect(() => {
    setRemainingStudents(allStudents);
    setHistory([]);
    setWinner(null);
    setCurrentDisplayName(null);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allStudents));
    } catch (e) {
      // ignore
    }
  }, [allStudents]);

  // Web Audio Synthesizer
  const playTickSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {
      // ignore
    }
  }, [soundEnabled]);

  const playFanfareSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const startAt = ctx.currentTime + idx * 0.09;
        osc.frequency.setValueAtTime(freq, startAt);
        gain.gain.setValueAtTime(0.12, startAt);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + 0.35);
      });
    } catch (e) {
      // ignore
    }
  }, [soundEnabled]);

  // Handle Pasting new student list
  const handleApplyPaste = () => {
    const parsed = parseStudentNames(pasteInput);
    if (parsed.length === 0) {
      alert('Could not find any student names in the pasted text. Please enter at least 1 name.');
      return;
    }
    setAllStudents(parsed);
    setShowPasteArea(false);
    setPasteInput('');
  };

  const handleLoadSample = () => {
    setAllStudents(SAMPLE_STUDENTS);
    setShowPasteArea(false);
  };

  const handleResetPool = () => {
    setRemainingStudents(allStudents);
    setWinner(null);
    setCurrentDisplayName(null);
  };

  const handleRemoveStudent = (studentName) => {
    const updated = allStudents.filter((s) => s.toLowerCase() !== studentName.toLowerCase());
    setAllStudents(updated);
  };

  // Perform Random Selection Animation
  const handleRoll = () => {
    if (isRolling || remainingStudents.length === 0) return;

    setIsRolling(true);
    setWinner(null);

    // Pick a candidate randomly from the REMAINING students (guarantees non-repeat)
    const chosenIndex = Math.floor(Math.random() * remainingStudents.length);
    const chosenStudent = remainingStudents[chosenIndex];

    const animationDuration = 2600; // ms
    const startTime = performance.now();
    let lastTickTime = 0;
    let tickInterval = 60; // starts fast, then eases out

    const frameStep = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);

      // Ease-out interval curve
      tickInterval = 50 + Math.pow(progress, 2.8) * 320;

      if (now - lastTickTime >= tickInterval) {
        lastTickTime = now;
        // Display random name during spin
        const randomDisplay = allStudents[Math.floor(Math.random() * allStudents.length)];
        setCurrentDisplayName(randomDisplay);
        playTickSound();
      }

      if (progress < 1) {
        requestAnimationFrame(frameStep);
      } else {
        // Roll finished!
        setIsRolling(false);
        setCurrentDisplayName(chosenStudent);
        setWinner(chosenStudent);
        playFanfareSound();

        // Confetti celebration
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        // Add to history
        setHistory((prev) => [
          {
            name: chosenStudent,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          },
          ...prev,
        ]);

        // Remove from remaining pool immediately so this student cannot be picked twice
        setRemainingStudents((prev) => prev.filter((s) => s.toLowerCase() !== chosenStudent.toLowerCase()));
      }
    };

    requestAnimationFrame(frameStep);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#242321]/60 backdrop-blur-xs animate-fade-in">
      <div
        className={`bg-surface rounded-2xl border border-border-neutral shadow-2xl flex flex-col overflow-hidden w-full transition-all duration-300 ${
          isFullScreen ? 'h-screen w-screen max-w-none max-h-none rounded-none' : 'max-w-5xl h-[88vh] max-h-[820px]'
        }`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-neutral bg-surface-container-low">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-[20px]">shuffle</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm font-bold text-text-primary">
                Quick Random Student Picker
              </h2>
              <span className="font-label-sm text-label-sm text-text-secondary hidden sm:inline">
                Stand-alone Classroom Tool • No Session or Login Required
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className="p-2 rounded-lg border border-border-neutral bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              <span className="material-symbols-outlined text-[18px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullScreen((v) => !v)}
              className="p-2 rounded-lg border border-border-neutral bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
              title={isFullScreen ? 'Exit full screen' : 'Full screen projector view'}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isFullScreen ? 'fullscreen_exit' : 'fullscreen'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-border-neutral bg-surface text-text-secondary hover:text-error hover:bg-error/10 transition-colors"
              title="Close picker"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Modal Main Body: 2-column layout */}
        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          {/* Left Column: Student List & Word/Excel Paste Area */}
          <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-border-neutral flex flex-col bg-surface-container-low shrink-0">
            {/* Top Toolbar */}
            <div className="p-4 border-b border-border-neutral space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm font-bold text-text-primary uppercase tracking-wider">
                  Class Roster ({allStudents.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowPasteArea(!showPasteArea)}
                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-sm text-label-sm font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]">description</span>
                  <span>{showPasteArea ? 'View Roster' : 'Paste from Excel/Word'}</span>
                </button>
              </div>

              {/* Non-repeating rule banner */}
              <div className="flex items-center gap-2 font-label-sm text-label-sm text-success bg-success/10 p-2.5 rounded-lg border border-success/30 font-medium">
                <span className="material-symbols-outlined text-success text-[16px] shrink-0">check_circle</span>
                <span>No Duplicates: Picked students are excluded from this round</span>
              </div>
            </div>

            {/* Content Area: Paste Form or Chip List */}
            {showPasteArea ? (
              <div className="p-4 flex flex-col flex-1 overflow-y-auto space-y-3">
                <div className="font-body-sm text-body-sm text-text-secondary">
                  Copy student names from <strong>Excel</strong>, <strong>Word</strong>, or <strong>Sheets</strong> and paste directly below:
                </div>
                <textarea
                  className="w-full p-3 bg-surface border border-border-neutral rounded-lg font-mono text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary flex-1 resize-none"
                  rows={8}
                  value={pasteInput}
                  onChange={(e) => setPasteInput(e.target.value)}
                  placeholder={"1. John Doe\n2. Jane Smith\nAlex Rivera\n..."}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleApplyPaste}
                    className="flex-1 py-2 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-sm text-label-sm font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">check</span>
                    <span>Apply Pasted List</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="py-2 px-3 rounded-lg bg-surface border border-border-neutral text-text-secondary hover:text-text-primary hover:bg-surface-container font-label-sm text-label-sm font-bold transition-colors"
                    title="Load sample roster of computer scientists"
                  >
                    Sample
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  {allStudents.length === 0 ? (
                    <div className="text-center py-8 px-4 font-body-sm text-body-sm text-text-secondary">
                      No students loaded. Click <strong>Paste from Excel/Word</strong> above to add names.
                    </div>
                  ) : (
                    allStudents.map((name, idx) => {
                      const inPool = remainingStudents.includes(name);
                      return (
                        <div
                          key={name + idx}
                          className={`flex items-center justify-between p-2.5 rounded-lg border transition-all text-xs ${
                            inPool
                              ? 'bg-surface border-border-neutral text-text-primary'
                              : 'bg-surface-container-high/60 border-transparent text-text-secondary'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`truncate font-medium ${
                                inPool ? 'text-text-primary' : 'line-through text-text-secondary'
                              }`}
                            >
                              {idx + 1}. {name}
                            </span>
                            {!inPool && (
                              <span className="text-[10px] font-bold bg-surface-container-highest text-text-secondary px-1.5 py-0.5 rounded-full shrink-0">
                                Picked ✓
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(name)}
                            className="text-text-secondary hover:text-error p-1 transition-colors"
                            title="Delete from roster"
                          >
                            <span className="material-symbols-outlined text-[14px]">close</span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Bottom list stats & actions */}
                <div className="p-3 border-t border-border-neutral bg-surface flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-bold text-text-secondary">
                    In Pool:{' '}
                    <strong className="text-primary font-bold">{remainingStudents.length}</strong> / {allStudents.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetPool}
                    className="px-2.5 py-1 rounded-lg bg-surface border border-border-neutral text-text-secondary hover:text-text-primary hover:bg-surface-container font-label-sm text-label-sm font-semibold flex items-center gap-1 transition-colors"
                    title="Put all students back into the pool"
                  >
                    <span className="material-symbols-outlined text-[14px]">restart_alt</span>
                    <span>Reset Pool</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Dynamic Spinning Stage & History */}
          <div className="flex-1 flex flex-col bg-surface overflow-y-auto">
            {/* Rolling Arena */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center">
              {/* Giant Name Display Card */}
              <div
                className={`w-full max-w-xl min-h-[220px] rounded-2xl p-8 mb-6 flex flex-col items-center justify-center transition-all duration-300 ${
                  isRolling
                    ? 'bg-secondary-fixed/30 border-2 border-primary shadow-lg scale-100'
                    : winner
                    ? 'bg-success/10 border-2 border-success shadow-lg scale-105'
                    : 'bg-surface-container-low border-2 border-dashed border-border-neutral'
                }`}
              >
                {isRolling ? (
                  <>
                    <div className="flex items-center gap-2 text-primary mb-3">
                      <span className="material-symbols-outlined text-[20px] animate-spin">shuffle</span>
                      <span className="font-label-sm text-label-sm font-bold tracking-wider uppercase">
                        Rolling Roster...
                      </span>
                    </div>
                    <div className="font-headline-lg-mobile text-headline-lg-mobile font-extrabold text-text-primary tracking-tight">
                      {currentDisplayName}
                    </div>
                  </>
                ) : winner ? (
                  <>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success text-on-error font-label-sm text-label-sm font-bold mb-3 shadow-xs">
                      <span className="material-symbols-outlined text-[16px]">emoji_events</span>
                      <span>SELECTED STUDENT</span>
                    </div>
                    <div className="font-headline-lg text-headline-lg font-extrabold text-text-primary tracking-tight mb-2">
                      {winner}
                    </div>
                    <div className="font-body-sm text-body-sm text-success font-semibold">
                      🎉 It&apos;s your turn to answer or present!
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-secondary-fixed text-secondary flex items-center justify-center mb-3">
                      <span className="material-symbols-outlined text-[28px]">auto_awesome</span>
                    </div>
                    <div className="font-headline-sm text-headline-sm font-bold text-text-primary mb-1">
                      Ready to Roll
                    </div>
                    <p className="font-body-sm text-body-sm text-text-secondary max-w-sm">
                      {remainingStudents.length > 0
                        ? `${remainingStudents.length} student${remainingStudents.length === 1 ? '' : 's'} waiting in the pool. Click the button below to randomly pick one!`
                        : 'All students have been chosen! Click "Reset Pool" on the left to start a new round.'}
                    </p>
                  </>
                )}
              </div>

              {/* Big Action Buttons */}
              <div className="flex flex-col items-center gap-3">
                <div className="flex gap-3 items-center flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={handleRoll}
                    disabled={isRolling || remainingStudents.length === 0}
                    className="h-14 px-10 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-bold text-base flex items-center gap-2.5 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <span className={`material-symbols-outlined text-[20px] ${isRolling ? 'animate-spin' : ''}`}>
                      shuffle
                    </span>
                    <span>
                      {isRolling
                        ? 'Rolling...'
                        : remainingStudents.length === 0
                        ? 'All Students Picked'
                        : 'Pick Random Student'}
                    </span>
                  </button>

                  {(winner || remainingStudents.length < allStudents.length) && (
                    <button
                      type="button"
                      onClick={handleResetPool}
                      className="h-14 px-6 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-neutral text-text-primary font-bold text-sm flex items-center gap-2 transition-colors"
                      title="Reset all students into the pool for a new round"
                    >
                      <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                      <span>Reset Pool</span>
                    </button>
                  )}
                </div>

                {remainingStudents.length === 0 && allStudents.length > 0 && (
                  <div className="p-3 bg-success/10 border border-success/30 rounded-xl font-label-sm text-label-sm text-success font-semibold flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                    <span>All students have been chosen without duplicates! Click Reset Pool to begin another round.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Pick History Banner */}
            {history.length > 0 && (
              <div className="border-t border-border-neutral p-4 sm:px-6 bg-surface-container-low">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-text-primary">
                    <span className="material-symbols-outlined text-primary text-[16px]">schedule</span>
                    <span>Roll History ({history.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="font-label-sm text-label-sm text-text-secondary hover:text-error transition-colors"
                  >
                    Clear history
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {history.map((item, idx) => (
                    <span
                      key={item.name + idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border-neutral font-label-sm text-label-sm font-medium text-text-primary shadow-xs"
                    >
                      <span className="font-bold text-primary">#{history.length - idx}</span>
                      <span>{item.name}</span>
                      <span className="text-[10px] text-text-secondary">{item.time}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

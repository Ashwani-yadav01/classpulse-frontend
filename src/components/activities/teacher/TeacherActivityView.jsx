import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Alert } from '../../common/Alert';
import { Modal } from '../../common/Modal';
import { ConfirmModal } from '../../common/ConfirmModal';
import { activityService } from '../../../services/activityService';
import { responseService } from '../../../services/responseService';
import { wsService } from '../../../services/websocketService';
import confetti from 'canvas-confetti';

export const TeacherActivityView = ({
  activity,
  sessionId,
  auth,
  onActivityUpdated,
  onActivityClosed,
  onActivityDeleted,
  totalActivities = 1,
  activityIndex = 0,
  onNextActivity,
  hasDraftActivities = false,
  launchingNext = false,
}) => {
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [results, setResults] = useState(null);
  const [loadingResults, setLoadingResults] = useState(false);
  const [pickingStudent, setPickingStudent] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [selectedResponseDetail, setSelectedResponseDetail] = useState(null);
  const [drilldownTitle, setDrilldownTitle] = useState('');
  const [drilldownList, setDrilldownList] = useState([]);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState(false);

  // Fetch results from backend
  const fetchResults = useCallback(async () => {
    if (!activity?.id) return;
    setLoadingResults(true);
    setActionError(null);
    try {
      const data = await responseService.getResults(sessionId, activity.id, auth);
      setResults(data);
    } catch (err) {
      console.warn('Failed to fetch activity results', err);
    } finally {
      setLoadingResults(false);
    }
  }, [sessionId, activity?.id, auth]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Subscribe to real-time events for this activity and teacher channel
  useEffect(() => {
    if (!sessionId || !activity?.id) return;

    const activityTopic = `/topic/sessions/${sessionId}/activities/${activity.id}`;
    const teacherTopic = `/topic/sessions/${sessionId}/teacher`;

    const handleEvent = (event) => {
      if (event && event.eventType) {
        fetchResults();
        if (event.eventType === 'RANDOM_PICKER_SELECTED') {
          confetti({
            particleCount: 60,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      }
    };

    const unsubActivity = wsService.subscribe(activityTopic, handleEvent);
    const unsubTeacher = wsService.subscribe(teacherTopic, handleEvent);

    return () => {
      unsubActivity();
      unsubTeacher();
    };
  }, [sessionId, activity?.id, fetchResults]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  // Handle Activate
  const handleActivate = async () => {
    setActionError(null);
    try {
      const updated = await activityService.activateActivity(sessionId, activity.id, auth);
      onActivityUpdated(updated);
    } catch (err) {
      setActionError(err.message || 'Failed to activate activity.');
    }
  };

  // Handle Close / Lock
  const handleClose = async () => {
    setActionError(null);
    try {
      const closed = await activityService.closeActivity(sessionId, activity.id, auth);
      onActivityClosed(closed);
    } catch (err) {
      setActionError(err.message || 'Failed to lock activity.');
    }
  };

  // Handle Delete Activity
  const handleDelete = async () => {
    setDeletingActivity(true);
    setActionError(null);
    try {
      await activityService.deleteActivity(sessionId, activity.id, auth);
      setConfirmDeleteOpen(false);
      if (onActivityDeleted) {
        onActivityDeleted(activity.id);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to delete activity.');
    } finally {
      setDeletingActivity(false);
    }
  };

  // Handle Visibility toggles
  const handleToggleVisibility = async (key) => {
    setTogglingVisibility(true);
    setActionError(null);
    try {
      const currentConfig = activity.configJson ? JSON.parse(activity.configJson) : {};
      const newResultsVisible = key === 'resultsVisible' ? !currentConfig.resultsVisible : currentConfig.resultsVisible;
      const newShowCorrect = key === 'showCorrectAnswer' ? !currentConfig.showCorrectAnswer : currentConfig.showCorrectAnswer;

      const updated = await responseService.updateVisibility(
        sessionId,
        activity.id,
        {
          resultsVisible: newResultsVisible,
          showCorrectAnswer: newShowCorrect,
        },
        auth
      );
      onActivityUpdated(updated);
      fetchResults();
    } catch (err) {
      setActionError(err.message || 'Failed to update visibility settings.');
    } finally {
      setTogglingVisibility(false);
    }
  };

  // Roll random student picker
  const handlePickRandomStudent = async () => {
    setPickingStudent(true);
    setActionError(null);
    try {
      const currentConfig = activity.configJson ? JSON.parse(activity.configJson) : {};
      const exclude = currentConfig.excludePreviouslyPicked !== false;
      const res = await activityService.pickRandomStudent(sessionId, activity.id, exclude, auth);
      fetchResults();
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch (err) {
      setActionError(err.message || 'Failed to roll student.');
    } finally {
      setPickingStudent(false);
    }
  };

  const openDrilldown = (title, list) => {
    setDrilldownTitle(title);
    setDrilldownList(list || []);
  };

  const formatDuration = (ms) => {
    if (!ms) return '';
    const secs = Math.round(ms / 1000);
    return `${secs}s`;
  };

  const parsedConfig = activity.configJson ? (() => {
    try { return JSON.parse(activity.configJson); } catch (e) { return {}; }
  })() : {};

  const isResultsVisible = Boolean(parsedConfig.resultsVisible);
  const isShowCorrectAnswer = Boolean(parsedConfig.showCorrectAnswer);
  const isActive = activity.status === 'ACTIVE';
  const isDraft = activity.status === 'DRAFT';
  const isClosed = activity.status === 'CLOSED';

  const totalResponses = results?.totalResponses ?? 0;

  return (
    <div
      ref={containerRef}
      className={`w-full bg-surface shadow-sm border border-border-neutral space-y-4 animate-fade-in ${
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto p-6 sm:p-10 rounded-none'
          : 'rounded-xl p-4 sm:p-6'
      }`}
    >
      {actionError && <Alert type="error" message={actionError} onClose={() => setActionError(null)} />}

      {/* Header of Deck (Stitch zip_2 lines 117-130) */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-neutral/60">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-warning/15 text-warning font-label-sm text-label-sm font-bold uppercase tracking-wider">
            {isActive
              ? `Active • Activity ${activityIndex + 1} of ${totalActivities}`
              : isDraft
              ? `Queued • Activity ${activityIndex + 1} of ${totalActivities}`
              : `Concluded • Activity ${activityIndex + 1} of ${totalActivities}`}
          </span>
          <span className="font-label-sm text-label-sm text-text-secondary">
            {activity.type.replace('_', ' ')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFullscreen}
            className="flex items-center gap-1 text-text-secondary hover:text-text-primary px-2.5 py-1 rounded-lg bg-background-secondary transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit full screen' : 'Full screen'}
            aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
            type="button"
          >
            <span className="material-symbols-outlined text-[16px]">
              {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
            </span>
            <span className="hidden sm:inline font-label-sm text-label-sm font-semibold">
              {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            </span>
          </button>

          {/* Lock Status Indicator Button */}
          {isActive ? (
            <button
              onClick={handleClose}
              className="flex items-center gap-1 text-text-secondary hover:text-text-primary px-2.5 py-1 rounded-lg bg-background-secondary transition-colors"
              title="Lock activity"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">lock_open</span>
              <span className="font-label-sm text-label-sm font-semibold">Accepting</span>
            </button>
          ) : isDraft ? (
            <button
              onClick={handleActivate}
              className="flex items-center gap-1 text-on-primary bg-primary hover:bg-primary-container px-3 py-1 rounded-lg transition-colors font-label-sm text-label-sm font-bold shadow-xs"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">play_arrow</span>
              <span>Launch Activity</span>
            </button>
          ) : (
            <span className="flex items-center gap-1 text-text-secondary px-2.5 py-1 rounded-lg bg-surface-container font-label-sm text-label-sm font-semibold">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Locked</span>
            </span>
          )}
        </div>
      </div>

      {/* Active Question Title */}
      <h3 className="font-headline-sm text-headline-sm font-bold text-text-primary mt-1 mb-4 leading-snug break-words [overflow-wrap:anywhere]">
        {activity.title}
      </h3>

      {/* A. MCQ & B. POLL INTERACTIVE LIVE TALLY (Stitch zip_2 lines 136-180) */}
      {(activity.type === 'MCQ' || activity.type === 'POLL') && (
        <div className="space-y-3">
          {results?.options && results.options.length > 0 ? (
            results.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isCorrect = Boolean(opt.isCorrect && (isShowCorrectAnswer || isClosed));
              const pct = Math.round(opt.percentage || 0);

              return (
                <div
                  key={opt.optionId || idx}
                  className={`relative overflow-hidden rounded-xl p-3 transition-all border border-border-neutral/60 ${
                    isCorrect ? 'bg-surface-container-low' : 'bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  {/* Real animated progress fill bar */}
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-700 rounded-l-xl ${
                      isCorrect ? 'bg-success/15' : 'bg-primary/10'
                    }`}
                    style={{ width: `${pct}%` }}
                  ></div>

                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md font-label-md text-label-md font-bold flex items-center justify-center shadow-xs shrink-0 ${
                          isCorrect
                            ? 'bg-success text-on-error'
                            : 'bg-surface text-text-primary'
                        }`}
                      >
                        {letter}
                      </span>
                      <span
                        className={`font-body-md text-body-md truncate ${
                          isCorrect ? 'font-bold text-text-primary' : 'font-medium text-text-primary'
                        }`}
                      >
                        {opt.optionText}
                      </span>
                      {isCorrect && (
                        <span
                          className="material-symbols-outlined text-success text-[18px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          check_circle
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() =>
                          opt.voters?.length &&
                          openDrilldown(`Students who selected "${opt.optionText}"`, opt.voters)
                        }
                        className={`font-label-sm text-label-sm ${
                          isCorrect ? 'text-success font-semibold' : 'text-text-secondary'
                        } ${opt.voters?.length ? 'hover:underline cursor-pointer' : ''}`}
                      >
                        {opt.count || 0} votes
                      </button>
                      <span
                        className={`font-label-md text-label-md font-bold ${
                          isCorrect ? 'text-success' : 'text-text-primary'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 text-center rounded-xl bg-surface-container-low text-text-secondary font-label-sm text-label-sm border border-dashed border-border-neutral">
              Waiting for student votes to roll in...
            </div>
          )}
        </div>
      )}

      {/* C. WORD CLOUD */}
      {activity.type === 'WORD_CLOUD' && (
        <div className="space-y-3">
          {results?.wordCloud && results.wordCloud.length > 0 ? (
            <div className="p-6 rounded-xl bg-surface-container-low border border-border-neutral text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-md mx-auto">
                {(() => {
                  const maxCount = Math.max(...results.wordCloud.map((w) => w.count), 1);
                  return results.wordCloud.map((item, idx) => {
                    const ratio = item.count / maxCount;
                    const fontSize = Math.max(0.85, 0.85 + ratio * 0.6);
                    const colors = [
                      'bg-secondary-fixed text-on-secondary-fixed',
                      'bg-primary-fixed text-on-primary-fixed',
                      'bg-tertiary-fixed text-on-tertiary-fixed',
                      'bg-surface-container-high text-primary',
                    ];
                    const badgeClass = colors[idx % colors.length];

                    return (
                      <button
                        key={idx}
                        onClick={() =>
                          openDrilldown(`Students who submitted "${item.word}"`, item.respondents || [])
                        }
                        className={`px-3 py-1.5 rounded-full font-bold shadow-xs hover:scale-105 transition-transform ${badgeClass}`}
                        style={{ fontSize: `${fontSize}rem` }}
                        type="button"
                      >
                        <span>{item.word}</span>
                        <span className="ml-1 opacity-70 text-[10px]">({item.count})</span>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-surface-container-low border border-dashed border-border-neutral text-text-secondary font-label-sm text-label-sm space-y-2">
              <span className="material-symbols-outlined text-[32px] text-primary">cloud</span>
              <p>Word cloud will bloom here as students submit keywords.</p>
            </div>
          )}
        </div>
      )}

      {/* D. OPEN QUESTION */}
      {activity.type === 'OPEN_QUESTION' && (
        <div className="space-y-2.5">
          {results?.textAnswers && results.textAnswers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {results.textAnswers.map((ans) => (
                <div
                  key={ans.responseId}
                  onClick={() =>
                    setSelectedResponseDetail({
                      displayName: ans.displayName || 'Student',
                      answerSummary: ans.answerText,
                      submittedAt: ans.submittedAt,
                      responseTimeMs: ans.responseTimeMs,
                    })
                  }
                  className="p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-neutral cursor-pointer transition-colors space-y-1.5"
                >
                  <p className="font-body-sm text-body-sm text-text-primary line-clamp-3">
                    "{ans.answerText}"
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1 border-t border-border-neutral/60">
                    <span className="font-bold text-primary">{ans.displayName || 'Student'}</span>
                    <span>{formatDuration(ans.responseTimeMs)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-surface-container-low border border-dashed border-border-neutral text-text-secondary font-label-sm text-label-sm space-y-2">
              <span className="material-symbols-outlined text-[32px] text-primary">chat</span>
              <p>Waiting for long-form student derivations and responses...</p>
            </div>
          )}
        </div>
      )}

      {/* E. RANDOM PICKER */}
      {activity.type === 'RANDOM_PICKER' && (
        <div className="text-center py-4 space-y-4">
          {isActive ? (
            <button
              onClick={handlePickRandomStudent}
              disabled={pickingStudent || (results?.randomPicker && results.randomPicker.totalEligible === 0)}
              className="h-12 px-6 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold inline-flex items-center gap-2 shadow-sm transition-all active:scale-95 disabled:opacity-50"
              type="button"
            >
              <span className={`material-symbols-outlined text-[20px] ${pickingStudent ? 'animate-spin' : ''}`}>
                shuffle
              </span>
              <span>
                {pickingStudent
                  ? 'Rolling reel...'
                  : results?.randomPicker && results.randomPicker.totalEligible === 0
                  ? 'All Students Picked'
                  : 'Roll Random Student'}
              </span>
            </button>
          ) : (
            <div className="p-4 bg-surface-container-low rounded-xl text-label-sm text-text-secondary">
              Launch activity to start picking students randomly.
            </div>
          )}

          {results?.randomPicker?.latestSelection && (
            <div className="p-6 rounded-2xl bg-secondary-fixed/50 border border-secondary-container max-w-sm mx-auto text-center space-y-2 animate-fade-in shadow-xs">
              <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center mx-auto shadow-xs">
                <span className="material-symbols-outlined text-[24px]">award_star</span>
              </div>
              <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary">
                Selected Student Spotlight
              </span>
              <h4 className="font-headline-sm text-headline-sm font-bold text-text-primary">
                {results.randomPicker.latestSelection.displayName}
              </h4>
              <span className="text-[11px] text-text-secondary block">
                Selected at {new Date(results.randomPicker.latestSelection.pickedAt).toLocaleTimeString()}
              </span>
            </div>
          )}

          {results?.randomPicker && (
            <div className="flex items-center justify-center gap-3 font-label-sm text-label-sm font-semibold text-text-secondary">
              <span className="px-3 py-1 bg-surface-container rounded-full">
                Remaining: <strong className="text-primary">{results.randomPicker.totalEligible}</strong>
              </span>
              <span className="px-3 py-1 bg-surface-container rounded-full">
                Picked: <strong>{results.randomPicker.totalPickedSoFar}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* F. BRAINSTORMING */}
      {activity.type === 'BRAINSTORMING' && (
        <div className="space-y-2.5">
          {results?.ideas && results.ideas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {results.ideas.map((idea) => (
                <div
                  key={idea.responseId}
                  className="p-3.5 rounded-xl bg-surface-container-low border border-border-neutral shadow-xs space-y-1.5"
                >
                  <p className="font-body-sm text-body-sm text-text-primary leading-relaxed">
                    "{idea.ideaText}"
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1 border-t border-border-neutral/60">
                    <span className="font-bold text-primary">{idea.displayName || 'Student'}</span>
                    <span>{formatDuration(idea.responseTimeMs)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-surface-container-low border border-dashed border-border-neutral text-text-secondary font-label-sm text-label-sm space-y-2">
              <span className="material-symbols-outlined text-[32px] text-warning">lightbulb</span>
              <p>Waiting for collaborative student ideas on the board...</p>
            </div>
          )}
        </div>
      )}

      {/* G. PRIORITIZATION */}
      {activity.type === 'PRIORITIZATION' && (
        <div className="space-y-2">
          {results?.options && results.options.length > 0 ? (
            [...results.options]
              .sort((a, b) => (a.rank || 999) - (b.rank || 999))
              .map((opt, idx) => (
                <div
                  key={opt.optionId || idx}
                  className={`flex items-center justify-between p-3 rounded-xl border border-border-neutral/60 ${
                    idx === 0 ? 'bg-secondary-fixed/40 border-secondary-container' : 'bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md font-label-md text-label-md font-bold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface text-text-secondary border border-border-neutral'
                      }`}
                    >
                      #{opt.rank || idx + 1}
                    </span>
                    <span className="font-body-md text-body-md font-medium text-text-primary truncate">
                      {opt.optionText}
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm font-semibold text-text-secondary">
                    Avg Rank: {Number(opt.averageRank || opt.rank || idx + 1).toFixed(1)}
                  </span>
                </div>
              ))
          ) : (
            <div className="p-6 text-center rounded-xl bg-surface-container-low text-text-secondary font-label-sm text-label-sm border border-dashed border-border-neutral">
              Waiting for student rankings...
            </div>
          )}
        </div>
      )}

      {/* Live Status Meter Footer (Stitch zip_2 lines 182-188) */}
      <div className="mt-4 pt-3 flex items-center justify-between bg-surface-container-low/60 px-3 py-2 rounded-lg border border-border-neutral/50">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-success">how_to_reg</span>
          <span className="font-label-md text-label-md font-bold text-text-primary">
            {totalResponses} Submitted
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {results?.responseDetails?.length > 0 && (
            <button
              onClick={() => openDrilldown(`All Submissions (${totalResponses})`, results.responseDetails)}
              className="text-primary hover:underline font-label-sm text-label-sm font-semibold mr-1"
            >
              Roster
            </button>
          )}
          <span className="px-2 py-0.5 rounded-full bg-success/15 font-label-sm text-label-sm font-bold text-success">
            {totalResponses > 0 ? `${totalResponses} Active` : '0 Live'}
          </span>
        </div>
      </div>

      {/* Live Teacher Actions Deck (Stitch zip_2 lines 190-200) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          onClick={() => handleToggleVisibility('resultsVisible')}
          disabled={togglingVisibility}
          className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg font-label-md text-label-md font-bold transition-all shadow-xs border border-border-neutral ${
            isResultsVisible
              ? 'bg-success/15 text-success hover:bg-success/20 border-success/30'
              : 'bg-background-secondary text-text-primary hover:bg-surface-container'
          }`}
          type="button"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isResultsVisible ? 'visibility_off' : 'visibility'}
          </span>
          <span>{isResultsVisible ? 'Hide from Class' : 'Show Answers'}</span>
        </button>

        {activity.type === 'MCQ' && (
          <button
            onClick={() => handleToggleVisibility('showCorrectAnswer')}
            disabled={togglingVisibility}
            className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg font-label-md text-label-md font-bold transition-all shadow-xs border border-border-neutral ${
              isShowCorrectAnswer
                ? 'bg-success/15 text-success hover:bg-success/20 border-success/30'
                : 'bg-background-secondary text-text-primary hover:bg-surface-container'
            }`}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{isShowCorrectAnswer ? 'Key Revealed' : 'Reveal Key'}</span>
          </button>
        )}

        {hasDraftActivities && (
          <button
            onClick={onNextActivity}
            disabled={launchingNext}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold shadow-sm transition-all"
            type="button"
          >
            <span>Next Activity</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        )}

        <button
          onClick={() => setConfirmDeleteOpen(true)}
          className="w-full flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-surface text-error hover:bg-error-container/20 font-label-sm text-label-sm font-semibold border border-border-neutral transition-colors col-span-1 sm:col-span-2 mt-1"
          type="button"
        >
          <span className="material-symbols-outlined text-[16px]">delete</span>
          <span>Delete Activity</span>
        </button>
      </div>

      {/* Drilldown Modal */}
      {drilldownTitle && (
        <Modal isOpen={Boolean(drilldownTitle)} onClose={() => setDrilldownTitle('')} title={drilldownTitle}>
          <div className="space-y-2 max-h-80 overflow-y-auto no-scrollbar">
            {drilldownList.length === 0 ? (
              <p className="text-text-secondary text-xs">No records available.</p>
            ) : (
              drilldownList.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs border border-border-neutral"
                >
                  <span className="font-semibold text-text-primary">
                    {item.displayName || item.name || 'Anonymous Student'}
                  </span>
                  <span className="text-text-secondary text-[11px]">
                    {item.submittedAt ? new Date(item.submittedAt).toLocaleTimeString() : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Activity"
        message={`Permanently delete "${activity.title}"? All submitted responses will be removed.`}
        confirmLabel="Delete"
        loading={deletingActivity}
      />
    </div>
  );
};

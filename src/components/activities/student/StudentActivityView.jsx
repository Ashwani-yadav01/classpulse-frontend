import React, { useState, useEffect, useCallback } from 'react';
import { Alert } from '../../common/Alert';
import { responseService } from '../../../services/responseService';
import { wsService } from '../../../services/websocketService';
import confetti from 'canvas-confetti';

export const StudentActivityView = ({
  activity,
  sessionId,
  participantToken,
  displayName,
}) => {
  // Submission States
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [textInput, setTextInput] = useState('');
  const [orderedOptions, setOrderedOptions] = useState([]);
  const [submittedResponse, setSubmittedResponse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Results State
  const [results, setResults] = useState(null);
  const [loadingResults, setLoadingResults] = useState(false);

  // Initialize options for prioritization
  useEffect(() => {
    if (activity && activity.type === 'PRIORITIZATION' && activity.options) {
      setOrderedOptions([...activity.options]);
    }
  }, [activity?.id]);

  // Fetch results if allowed by teacher
  const fetchResults = useCallback(async () => {
    if (!activity?.id || !participantToken) return;
    setLoadingResults(true);
    try {
      const data = await responseService.getResults(sessionId, activity.id, { participantToken });
      setResults(data);
    } catch (err) {
      if (err.status !== 403) {
        console.warn('Could not fetch results', err);
      }
    } finally {
      setLoadingResults(false);
    }
  }, [sessionId, activity?.id, participantToken]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Subscribe to live activity results and events in real time
  useEffect(() => {
    if (!sessionId || !activity?.id) return;

    const topic = `/topic/sessions/${sessionId}/activities/${activity.id}`;
    const unsubscribe = wsService.subscribe(topic, (event) => {
      if (event && event.eventType) {
        fetchResults();
        if (event.eventType === 'RANDOM_PICKER_SELECTED') {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
          });
        }
      }
    });

    return () => unsubscribe();
  }, [sessionId, activity?.id, fetchResults]);

  const parsedConfig = activity.configJson ? (() => {
    try { return JSON.parse(activity.configJson); } catch (e) { return {}; }
  })() : {};

  const allowRevision = activity.type === 'POLL' ? parsedConfig.allowVoteRevision !== false : Boolean(parsedConfig.allowRevision);
  const isLocked = activity.status === 'CLOSED';

  // Submit Answer
  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const payload = {};

    if (activity.type === 'MCQ' || activity.type === 'POLL') {
      if (!selectedOptionId) {
        setError('Please select an option.');
        return;
      }
      payload.selectedOptionId = selectedOptionId;
    } else if (activity.type === 'WORD_CLOUD' || activity.type === 'OPEN_QUESTION' || activity.type === 'BRAINSTORMING') {
      if (!textInput.trim()) {
        setError('Please enter a response.');
        return;
      }
      payload.textResponse = textInput.trim();
    } else if (activity.type === 'PRIORITIZATION') {
      if (!orderedOptions || orderedOptions.length === 0) {
        setError('Please rank the options.');
        return;
      }
      payload.orderedOptionIds = orderedOptions.map((opt) => opt.id);
    }

    setSubmitting(true);
    try {
      const res = await responseService.submitResponse(sessionId, activity.id, payload, participantToken);
      setSubmittedResponse(res);
      setSuccessMessage(
        activity.type === 'WORD_CLOUD'
          ? `Word "${payload.textResponse}" submitted! You can submit another word.`
          : res.revised
          ? 'Your response was updated!'
          : 'Response submitted successfully!'
      );
      if (activity.type === 'WORD_CLOUD') {
        setTextInput('');
      }
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
      });
      fetchResults();
    } catch (err) {
      if (err.status === 409) {
        setError('You have already submitted a response for this activity.');
      } else {
        setError(err.message || 'Failed to submit response.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMoveOption = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= orderedOptions.length) return;
    const copy = [...orderedOptions];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setOrderedOptions(copy);
  };

  return (
    <div className="bg-surface rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-space-md border border-border-neutral animate-fade-in">
      {/* Status pill & Activity header (Stitch zip_3 lines 107-113) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-space-xs bg-surface-container px-2.5 py-1 rounded-full border border-border-neutral/60">
          <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
          <span className="font-label-sm text-label-sm font-semibold text-text-primary">
            {isLocked ? 'Activity Concluded' : 'Poll Active • Live'}
          </span>
        </div>
        <span className="font-label-sm text-label-sm text-text-secondary">
          {activity.type.replace('_', ' ')}
        </span>
      </div>

      {/* The Core Lecture Question (Stitch zip_3 lines 115-122) */}
      <div className="flex flex-col gap-1">
        <h3 className="font-headline-sm text-headline-sm font-bold text-text-primary leading-snug">
          {activity.title}
        </h3>
        <p className="font-body-sm text-body-sm text-text-secondary">
          {activity.type === 'MCQ' && 'Select one answer. Real-time class distribution updates on screen.'}
          {activity.type === 'POLL' && 'Cast your vote. Aggregate distribution will display on the screen.'}
          {activity.type === 'WORD_CLOUD' && 'Submit observations or keywords to appear in the live word cloud.'}
          {activity.type === 'OPEN_QUESTION' && 'Enter your written derivation or answer for the instructor.'}
          {activity.type === 'PRIORITIZATION' && 'Rank these concepts in order from highest to lowest priority.'}
          {activity.type === 'BRAINSTORMING' && 'Contribute your ideas to the interactive classroom board.'}
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      {successMessage && <Alert type="success" message={successMessage} onClose={() => setSuccessMessage(null)} />}

      {/* Visual Context diagram snippet (Stitch code.html lines 124-130) */}
      <div className="w-full h-24 rounded-lg bg-surface-container overflow-hidden relative flex items-center px-space-md gap-space-md border border-border-neutral">
        <img
          className="w-20 h-16 rounded-md object-cover shrink-0"
          alt="Optical Boundary Index Diagram"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCK7hE4W2pG2etPdZs282fHMo2-A2vwXidlUuDVUDNFCCWBo52kGb0LMX-WWIo1nJ6waQBPyH5d-0JKTOEaKH2Xn4t5hye107KVW-ODzRiJnp_Ey7Zj3za_OHgZk6Zx0odYAYXbUpn5B2zKDnOsv3MVkwbHG4FwzaaPrReh3OlstKuSSXHipI9YAkOAtiEp_LASCrkLm0cIzPDDQfqvh_9QqBSqZGEO-nysceSCyOg"
        />
        <div className="flex flex-col justify-center min-w-0">
          <span className="font-label-md text-label-md font-bold text-text-primary">
            Active Lecture Topic Index
          </span>
          <span className="font-body-sm text-body-sm text-text-secondary text-[12px] leading-tight">
            ClassPulse In-Room Synchronization • Live Desk
          </span>
        </div>
      </div>

      {/* A. MCQ & B. POLL INTERFACE (Stitch zip_3 lines 132-203) */}
      {(activity.type === 'MCQ' || activity.type === 'POLL') && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          <div className="flex flex-col gap-space-sm">
            {activity.options?.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const letter = String.fromCharCode(65 + idx);

              if (isSelected) {
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => !isLocked && setSelectedOptionId(opt.id)}
                    className="w-full p-space-md rounded-xl bg-secondary-fixed transition-all flex items-center justify-between text-left shadow-sm border border-secondary-container cursor-pointer"
                  >
                    <div className="flex items-center gap-space-md min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-label-md text-label-md font-bold shrink-0">
                        {letter}
                      </div>
                      <span className="font-body-md text-body-md font-semibold text-on-secondary-fixed">
                        {opt.optionText}
                      </span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && setSelectedOptionId(opt.id)}
                  className="w-full p-space-md rounded-xl bg-surface-container transition-all flex items-center justify-between text-left group border border-border-neutral hover:bg-surface-container-high cursor-pointer"
                >
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center font-label-md text-label-md font-bold text-text-secondary shrink-0 border border-border-neutral">
                      {letter}
                    </div>
                    <span className="font-body-md text-body-md text-text-primary">
                      {opt.optionText}
                    </span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-surface flex items-center justify-center shrink-0 border border-border-neutral">
                    <span className="w-2 h-2 rounded-full bg-transparent"></span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Submission Bar & Confirmation (Stitch zip_3 lines 183-203) */}
          {submittedResponse ? (
            <div className="mt-space-xs bg-background-secondary rounded-xl p-space-md flex flex-col gap-space-sm border border-border-neutral animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs text-success">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <span className="font-label-md text-label-md font-bold">Response Submitted!</span>
                </div>
                <span className="font-label-sm text-label-sm text-text-secondary">
                  Saved {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-text-secondary leading-snug">
                {allowRevision
                  ? 'You can change your vote freely until the instructor locks the activity on the podium.'
                  : 'Your response is confirmed and recorded.'}
              </p>
              {allowRevision && !isLocked && (
                <div className="flex items-center gap-space-sm pt-1">
                  <button
                    type="submit"
                    disabled={submitting || !selectedOptionId}
                    className="flex-1 py-2.5 px-space-md bg-surface text-text-primary rounded-lg font-label-md text-label-md font-semibold hover:bg-surface-container active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-1.5 border border-border-neutral cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary-container">
                      sync
                    </span>
                    <span>{submitting ? 'Updating...' : 'Update Answer'}</span>
                  </button>
                  <div className="px-3 py-2 bg-surface rounded-lg shadow-sm flex items-center justify-center text-text-secondary font-label-sm text-label-sm border border-border-neutral">
                    <span>{results?.totalResponses || 1} Voted</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="submit"
              disabled={submitting || isLocked || !selectedOptionId}
              className="w-full h-13 py-3.5 bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg font-bold shadow-md hover:bg-secondary transition-all flex items-center justify-center gap-space-sm active:scale-[0.99] disabled:opacity-50 mt-2 cursor-pointer"
            >
              <span>{submitting ? 'Submitting...' : 'Submit Answer'}</span>
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          )}
        </form>
      )}

      {/* C. WORD CLOUD INTERFACE */}
      {activity.type === 'WORD_CLOUD' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary">
              Enter keyword or short observation
            </label>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="e.g. Refraction, Boundary, Light wave..."
              maxLength={40}
              required
              disabled={isLocked}
              className="w-full px-4 py-3 bg-surface-container rounded-lg font-body-md text-body-md text-text-primary focus:outline-none border border-border-neutral focus:border-primary-container transition-colors"
            />
            <span className="font-label-sm text-label-sm text-text-secondary">
              Max 40 chars • Submit multiple times as needed
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || isLocked || !textInput.trim()}
            className="w-full h-12 py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">cloud</span>
            <span>{submitting ? 'Sending...' : 'Send Word to Cloud'}</span>
          </button>
        </form>
      )}

      {/* D. OPEN QUESTION INTERFACE */}
      {activity.type === 'OPEN_QUESTION' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary">
              Your Written Derivation or Perspective
            </label>
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Write your explanation or answer..."
              rows={4}
              required
              disabled={isLocked}
              className="w-full p-3.5 bg-surface-container rounded-lg font-body-md text-body-md text-text-primary focus:outline-none border border-border-neutral focus:border-primary-container transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || isLocked || !textInput.trim()}
            className="w-full h-12 py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            <span>{submitting ? 'Submitting...' : 'Submit Written Response'}</span>
          </button>
        </form>
      )}

      {/* E. PRIORITIZATION */}
      {activity.type === 'PRIORITIZATION' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          <div className="flex flex-col gap-2">
            {orderedOptions.map((opt, idx) => (
              <div
                key={opt.id}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-container border border-border-neutral"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-primary-container text-on-primary font-label-md text-label-md font-bold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <span className="font-body-md text-body-md text-text-primary truncate">
                    {opt.optionText}
                  </span>
                </div>
                {!isLocked && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveOption(idx, -1)}
                      className="p-1 rounded bg-surface hover:bg-surface-container-high disabled:opacity-30 border border-border-neutral"
                    >
                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedOptions.length - 1}
                      onClick={() => handleMoveOption(idx, 1)}
                      className="p-1 rounded bg-surface hover:bg-surface-container-high disabled:opacity-30 border border-border-neutral"
                    >
                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting || isLocked}
            className="w-full h-12 py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">format_list_numbered</span>
            <span>{submitting ? 'Saving Ranking...' : 'Submit Ranked Order'}</span>
          </button>
        </form>
      )}

      {/* F. BRAINSTORMING */}
      {activity.type === 'BRAINSTORMING' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary">
              Contribute an idea or concept
            </label>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Share an insight or suggestion..."
              maxLength={80}
              required
              disabled={isLocked}
              className="w-full px-4 py-3 bg-surface-container rounded-lg font-body-md text-body-md text-text-primary focus:outline-none border border-border-neutral focus:border-primary-container transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || isLocked || !textInput.trim()}
            className="w-full h-12 py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">lightbulb</span>
            <span>{submitting ? 'Posting...' : 'Post Idea to Board'}</span>
          </button>
        </form>
      )}
    </div>
  );
};

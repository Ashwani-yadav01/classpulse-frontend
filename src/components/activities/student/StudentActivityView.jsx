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
  const submissionStorageKey = `classpulse:submission:${sessionId}:${activity.id}`;
  const storedSubmission = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(submissionStorageKey) || 'null');
    } catch {
      return null;
    }
  })();

  // Submission States
  const [selectedOptionId, setSelectedOptionId] = useState(storedSubmission?.payload?.selectedOptionId || '');
  const [textInput, setTextInput] = useState('');
  const [orderedOptions, setOrderedOptions] = useState([]);
  const [submittedResponse, setSubmittedResponse] = useState(storedSubmission?.response || null);
  const [savedPayload, setSavedPayload] = useState(storedSubmission?.payload || null);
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
      if (err.status === 403) {
        setResults(null);
      } else {
        console.warn('Could not fetch results', err);
      }
    } finally {
      setLoadingResults(false);
    }
  }, [sessionId, activity?.id, activity?.configJson, activity?.status, participantToken]);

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
  const isCorrectRevealed = Boolean(parsedConfig.showCorrectAnswer || isLocked);
  const isResultsRevealed = Boolean(results?.resultsVisible);

  const optionResultById = new Map((results?.options || []).map((o) => [o.optionId, o]));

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
      setSavedPayload(payload);
      if (activity.type !== 'WORD_CLOUD') {
        try {
          sessionStorage.setItem(submissionStorageKey, JSON.stringify({ response: res, payload }));
        } catch (storageError) {
          console.warn('Could not preserve the submitted response for this tab.', storageError);
        }
      }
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
            {isLocked ? 'Closed' : 'Live'}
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
          {activity.type === 'MCQ' && 'Choose one answer.'}
          {activity.type === 'POLL' && 'Choose one answer.'}
          {activity.type === 'WORD_CLOUD' && 'Add a word or short phrase.'}
          {activity.type === 'OPEN_QUESTION' && 'Enter your answer.'}
          {activity.type === 'PRIORITIZATION' && 'Rank the options.'}
          {activity.type === 'BRAINSTORMING' && 'Add your idea.'}
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      {successMessage && <Alert type="success" message={successMessage} onClose={() => setSuccessMessage(null)} />}

      {/* A. MCQ & B. POLL INTERFACE (Stitch zip_3 lines 132-203) */}
      {(activity.type === 'MCQ' || activity.type === 'POLL') && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
          {activity.type === 'MCQ' && isCorrectRevealed && (
            <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs font-semibold text-success">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>Correct answer revealed by your instructor.</span>
            </div>
          )}

          <div className="flex flex-col gap-space-sm">
            {activity.options?.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const letter = String.fromCharCode(65 + idx);
              const optResult = optionResultById.get(opt.id);
              const revealedCorrect = opt.isCorrect === true || optResult?.isCorrect === true;
              const revealedIncorrect = (opt.isCorrect === false || optResult?.isCorrect === false) && isSelected;
              const showPct = isResultsRevealed && optResult != null;
              const pct = showPct ? Math.round(optResult.percentage || 0) : 0;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && setSelectedOptionId(opt.id)}
                  className={`relative overflow-hidden w-full p-space-md rounded-xl transition-all flex items-center justify-between text-left border cursor-pointer ${
                    revealedCorrect
                      ? 'bg-success/10 border-success shadow-sm'
                      : revealedIncorrect
                      ? 'bg-error/10 border-error shadow-sm'
                      : isSelected
                      ? 'bg-secondary-fixed border-secondary-container shadow-sm'
                      : 'bg-surface-container border-border-neutral hover:bg-surface-container-high'
                  }`}
                >
                  {showPct && (
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                        revealedCorrect ? 'bg-success/15' : 'bg-primary/10'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-space-md min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-label-md text-label-md font-bold shrink-0 ${
                        revealedCorrect
                          ? 'bg-success text-white'
                          : revealedIncorrect
                          ? 'bg-error text-white'
                          : isSelected
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface text-text-secondary border border-border-neutral'
                      }`}
                    >
                      {letter}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`font-body-md text-body-md ${
                          revealedCorrect || isSelected
                            ? 'font-semibold text-text-primary'
                            : 'text-text-primary'
                        }`}
                      >
                        {opt.optionText}
                      </span>
                      {revealedCorrect && (
                        <span className="text-[11px] font-bold text-success">Correct Answer</span>
                      )}
                      {revealedIncorrect && (
                        <span className="text-[11px] font-bold text-error">Your Pick • Incorrect</span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center gap-2 shrink-0">
                    {showPct && (
                      <span className="text-xs font-bold text-text-secondary">
                        {optResult.count || 0} ({pct}%)
                      </span>
                    )}
                    {revealedCorrect ? (
                      <div className="w-6 h-6 rounded-full bg-success text-white flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      </div>
                    ) : revealedIncorrect ? (
                      <div className="w-6 h-6 rounded-full bg-error text-white flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </div>
                    ) : isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-surface flex items-center justify-center shrink-0 border border-border-neutral">
                        <span className="w-2 h-2 rounded-full bg-transparent"></span>
                      </div>
                    )}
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
              Your word
            </label>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type a word"
              maxLength={40}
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
            <span className="material-symbols-outlined text-[18px]">cloud</span>
            <span>{submitting ? 'Sending...' : 'Submit'}</span>
          </button>
        </form>
      )}

      {/* D. OPEN QUESTION INTERFACE */}
      {activity.type === 'OPEN_QUESTION' && (
        submittedResponse ? (
          <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success" role="status">
            <p className="font-bold">Response submitted</p>
            {savedPayload?.textResponse && <p className="mt-2 whitespace-pre-wrap">{savedPayload.textResponse}</p>}
            {isLocked && <p className="mt-2">This activity is now closed.</p>}
          </div>
        ) : <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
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
        submittedResponse ? (
          <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success" role="status">
            <p className="font-bold">Ranking submitted</p>
            <p className="mt-1">Your response has been saved for this activity.</p>
          </div>
        ) : <form onSubmit={handleSubmit} className="flex flex-col gap-space-sm">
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
      {/* G. RANDOM PICKER */}
      {activity.type === 'RANDOM_PICKER' && (
        <div className="rounded-xl bg-surface-container-low border border-border-neutral p-5 text-center space-y-2">
          <span className="material-symbols-outlined text-[28px] text-primary">shuffle</span>
          <p className="text-sm font-semibold text-text-primary">
            {results?.randomPicker?.latestSelection
              ? `Selected: ${results.randomPicker.latestSelection.displayName}`
              : 'Waiting for your instructor to spin the Random Student Picker...'}
          </p>
          {results?.randomPicker?.latestSelection?.pickedAt && (
            <p className="text-xs text-text-secondary">
              Picked at {new Date(results.randomPicker.latestSelection.pickedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
      )}

      {/* LIVE CLASS RESULTS SECTION (shown when instructor reveals results) */}
      {isResultsRevealed && results && (
        <div className="mt-2 rounded-xl border border-border-neutral bg-surface-container-low p-4 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <span className="material-symbols-outlined text-[16px]">bar_chart</span>
              <span>Live Class Results</span>
            </div>
            <span className="text-xs font-semibold text-text-secondary">
              {results.totalResponses || 0} {results.totalResponses === 1 ? 'response' : 'responses'}
            </span>
          </div>

          {activity.type === 'WORD_CLOUD' && (
            results.wordCloud?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {results.wordCloud.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold"
                  >
                    {item.word} ({item.count})
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-secondary">No words submitted yet.</p>
            )
          )}

          {activity.type === 'OPEN_QUESTION' && (
            results.textAnswers?.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                {results.textAnswers.map((ans) => (
                  <div key={ans.responseId} className="rounded-lg bg-surface p-2.5 border border-border-neutral text-xs text-text-primary">
                    {ans.answerText}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-secondary">No answers submitted yet.</p>
            )
          )}

          {activity.type === 'BRAINSTORMING' && (
            results.ideas?.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                {results.ideas.map((idea) => (
                  <div key={idea.responseId} className="rounded-lg bg-surface p-2.5 border border-border-neutral text-xs text-text-primary">
                    {idea.ideaText}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-secondary">No ideas posted yet.</p>
            )
          )}

          {activity.type === 'PRIORITIZATION' && (
            results.options?.length > 0 ? (
              <div className="space-y-1.5">
                {results.options.map((opt, idx) => (
                  <div key={opt.optionId || idx} className="flex items-center justify-between rounded-lg bg-surface p-2.5 border border-border-neutral text-xs">
                    <span className="font-semibold text-text-primary">
                      #{opt.rank || idx + 1} {opt.optionText}
                    </span>
                    <span className="text-text-secondary font-bold">{opt.score ?? 0} pts</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-secondary">No rankings submitted yet.</p>
            )
          )}

          {(activity.type === 'MCQ' || activity.type === 'POLL') && (
            <p className="text-xs text-text-secondary">
              Vote counts and percentages are displayed on each option above.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

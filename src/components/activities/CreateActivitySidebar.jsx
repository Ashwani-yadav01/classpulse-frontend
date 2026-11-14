import React, { useState } from 'react';
import { Alert } from '../common/Alert';
import { activityService } from '../../services/activityService';

const ACTIVITY_TYPES = [
  {
    type: 'MCQ',
    label: 'Multiple Choice',
    iconName: 'check_box',
    desc: 'Quiz with single/multiple choices and mark correct answers.',
    hasOptions: true,
    hasCorrectAnswer: true,
  },
  {
    type: 'POLL',
    label: 'Opinion Poll',
    iconName: 'bar_chart',
    desc: 'Gather student sentiment across defined options.',
    hasOptions: true,
    hasCorrectAnswer: false,
  },
  {
    type: 'WORD_CLOUD',
    label: 'Word Cloud',
    iconName: 'cloud',
    desc: 'Generate a visual cloud of keywords and thoughts.',
    hasOptions: false,
  },
  {
    type: 'OPEN_QUESTION',
    label: 'Open Question',
    iconName: 'chat',
    desc: 'Collect detailed free-text answers and feedback.',
    hasOptions: false,
  },
  {
    type: 'RANDOM_PICKER',
    label: 'Random Picker',
    iconName: 'shuffle',
    desc: 'Randomly call on students fairly during live class.',
    hasOptions: false,
  },
  {
    type: 'BRAINSTORMING',
    label: 'Brainstorming',
    iconName: 'lightbulb',
    desc: 'Collect creative ideas onto a shared board.',
    hasOptions: false,
  },
  {
    type: 'PRIORITIZATION',
    label: 'Prioritization',
    iconName: 'format_list_numbered',
    desc: 'Have students rank items from highest to lowest priority.',
    hasOptions: true,
    hasCorrectAnswer: false,
  },
];

export const CreateActivitySidebar = ({ isOpen, onClose, sessionId, onCreated, auth }) => {
  const [selectedType, setSelectedType] = useState('MCQ');
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState([
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
  ]);
  const [allowRevision, setAllowRevision] = useState(true);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [excludePreviouslyPicked, setExcludePreviouslyPicked] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(null);

  if (!isOpen) return null;

  const activeMeta = ACTIVITY_TYPES.find((t) => t.type === selectedType) || ACTIVITY_TYPES[0];

  const handleAddOption = () => {
    setOptions([...options, { optionText: '', isCorrect: false }]);
  };

  const handleRemoveOption = (index) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, text) => {
    const updated = [...options];
    updated[index].optionText = text;
    setOptions(updated);
  };

  const handleToggleCorrect = (index) => {
    const updated = [...options];
    updated[index].isCorrect = !updated[index].isCorrect;
    setOptions(updated);
  };

  const handleSubmit = async (e, shouldClose = true) => {
    e?.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title or question for this activity.');
      return;
    }

    if (activeMeta.hasOptions) {
      const validOptions = options.map((o) => ({ ...o, optionText: o.optionText.trim() }));
      if (validOptions.length < 2) {
        setError('At least 2 options are required.');
        return;
      }
      if (validOptions.some((o) => !o.optionText)) {
        setError('Option text cannot be blank.');
        return;
      }
      if (activeMeta.hasCorrectAnswer && !validOptions.some((o) => o.isCorrect)) {
        setError('Multiple Choice Quizzes must have at least one option marked as correct.');
        return;
      }
    }

    setLoading(true);
    setError(null);
    setSaveSuccess(null);

    try {
      const payload = {
        type: selectedType,
        title: title.trim(),
        options: activeMeta.hasOptions
          ? options.map((o, idx) => ({
              optionText: o.optionText.trim(),
              isCorrect: Boolean(o.isCorrect),
              displayOrder: idx,
            }))
          : [],
        allowRevision,
        resultsVisible,
        showCorrectAnswer: activeMeta.hasCorrectAnswer ? showCorrectAnswer : false,
        excludePreviouslyPicked: selectedType === 'RANDOM_PICKER' ? excludePreviouslyPicked : false,
      };

      const created = await activityService.createActivity(sessionId, payload, auth);
      onCreated(created);

      if (shouldClose) {
        onClose();
      } else {
        setSaveSuccess(`"${created.title}" added to deck schedule! Ready for next question.`);
        setTitle('');
        setOptions([
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
        ]);
        setTimeout(() => setSaveSuccess(null), 3500);
      }
    } catch (err) {
      setError(err.message || 'Failed to create activity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#242321]/40 backdrop-blur-xs animate-fade-in"
      />

      {/* Slide-out Sidebar */}
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-lg bg-surface shadow-2xl z-50 flex flex-col border-l border-border-neutral animate-fade-in">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border-neutral flex items-center justify-between bg-surface-container-low">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
              Deck Scheduler
            </span>
            <h3 className="font-headline-sm text-headline-sm font-bold text-text-primary">
              Create New Activity
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
          {saveSuccess && <Alert type="success" message={saveSuccess} onClose={() => setSaveSuccess(null)} />}

          {/* Activity Type Grid */}
          <div className="space-y-2">
            <label className="font-label-sm text-label-sm font-bold text-text-primary uppercase tracking-wider">
              1. Choose Activity Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ACTIVITY_TYPES.map((act) => {
                const isSelected = selectedType === act.type;
                return (
                  <button
                    key={act.type}
                    type="button"
                    onClick={() => {
                      setSelectedType(act.type);
                      setError(null);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-secondary-fixed/50 border-primary-container ring-1 ring-primary-container'
                        : 'bg-surface-container-low border-border-neutral hover:bg-surface-container'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-primary-container text-on-primary shadow-xs'
                          : 'bg-surface text-text-secondary border border-border-neutral'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{act.iconName}</span>
                    </div>
                    <div className="truncate">
                      <span className="font-label-sm text-label-sm font-bold text-text-primary block truncate">
                        {act.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title / Question */}
          <div className="space-y-1.5">
            <label className="font-label-sm text-label-sm font-bold text-text-primary uppercase tracking-wider">
              2. Question or Prompt *
            </label>
            <textarea
              rows={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Which wave property changes when light passes from air into water?"
              className="w-full p-3 rounded-xl border border-border-neutral bg-surface-container font-body-md text-body-md text-text-primary placeholder:text-text-secondary/60 focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
              required
            />
          </div>

          {/* Configurable Options */}
          {activeMeta.hasOptions && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="font-label-sm text-label-sm font-bold text-text-primary uppercase tracking-wider">
                  3. Answer Options
                </label>
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="font-label-sm text-label-sm font-bold text-primary hover:text-secondary flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add_circle</span>
                  <span>Add Option</span>
                </button>
              </div>

              <div className="space-y-2">
                {options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-surface-container border border-border-neutral font-label-md text-label-md font-bold text-text-secondary flex items-center justify-center shrink-0">
                        {letter}
                      </span>
                      <input
                        type="text"
                        value={opt.optionText}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${letter}`}
                        className="flex-1 px-3 py-2 rounded-xl border border-border-neutral bg-surface-container font-body-sm text-body-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
                        required
                      />

                      {activeMeta.hasCorrectAnswer && (
                        <button
                          type="button"
                          onClick={() => handleToggleCorrect(idx)}
                          className={`h-9 px-2.5 rounded-xl border font-label-sm text-label-sm font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                            opt.isCorrect
                              ? 'bg-success/15 border-success/30 text-success'
                              : 'bg-surface border-border-neutral text-text-secondary hover:bg-surface-container'
                          }`}
                          title="Mark this option as correct key"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {opt.isCorrect ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <span>{opt.isCorrect ? 'Correct' : 'Mark'}</span>
                        </button>
                      )}

                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="p-1.5 text-text-secondary hover:text-error rounded-lg"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Behavior Toggles */}
          <div className="space-y-2 pt-2 border-t border-border-neutral/60">
            <span className="font-label-sm text-label-sm font-bold text-text-primary uppercase tracking-wider block mb-2">
              Activity Settings
            </span>

            <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-border-neutral cursor-pointer">
              <span className="font-label-sm text-label-sm font-semibold text-text-primary">
                Allow student vote revision
              </span>
              <input
                type="checkbox"
                checked={allowRevision}
                onChange={(e) => setAllowRevision(e.target.checked)}
                className="w-4 h-4 rounded text-primary-container focus:ring-primary-container accent-primary-container"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-border-neutral cursor-pointer">
              <span className="font-label-sm text-label-sm font-semibold text-text-primary">
                Show live results immediately
              </span>
              <input
                type="checkbox"
                checked={resultsVisible}
                onChange={(e) => setResultsVisible(e.target.checked)}
                className="w-4 h-4 rounded text-primary-container focus:ring-primary-container accent-primary-container"
              />
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border-neutral bg-surface-container-low flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary font-label-md text-label-md font-bold transition-colors shadow-xs cursor-pointer"
          >
            <span>Save & Add Another</span>
          </button>

          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">check</span>
            <span>{loading ? 'Saving...' : 'Save Activity'}</span>
          </button>
        </div>
      </div>
    </>
  );
};

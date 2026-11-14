import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Alert } from '../common/Alert';
import { Spinner } from '../common/Feedback';
import { activityService } from '../../services/activityService';

const ACTIVITY_TYPES = [
  {
    type: 'MCQ',
    label: 'Multiple Choice',
    iconName: 'check_box',
    desc: 'Quiz students with single/multiple choices and mark correct answers.',
    hasOptions: true,
    hasCorrectAnswer: true,
  },
  {
    type: 'POLL',
    label: 'Opinion Poll',
    iconName: 'bar_chart',
    desc: 'Gather student sentiment and opinions across defined options.',
    hasOptions: true,
    hasCorrectAnswer: false,
  },
  {
    type: 'WORD_CLOUD',
    label: 'Word Cloud',
    iconName: 'cloud',
    desc: 'Generate a visual cloud of keywords and short student thoughts.',
    hasOptions: false,
  },
  {
    type: 'OPEN_QUESTION',
    label: 'Open Question',
    iconName: 'chat',
    desc: 'Collect detailed free-text answers and feedback from students.',
    hasOptions: false,
  },
  {
    type: 'RANDOM_PICKER',
    label: 'Random Picker',
    iconName: 'shuffle',
    desc: 'Randomly call on eligible students fairly during live class.',
    hasOptions: false,
  },
  {
    type: 'BRAINSTORMING',
    label: 'Brainstorming',
    iconName: 'lightbulb',
    desc: 'Collect creative ideas and solutions on a shared board.',
    hasOptions: false,
  },
  {
    type: 'PRIORITIZATION',
    label: 'Prioritization',
    iconName: 'format_list_numbered',
    desc: 'Have students rank multiple items from highest to lowest priority.',
    hasOptions: true,
    hasCorrectAnswer: false,
  },
];

export const CreateActivityModal = ({ isOpen, onClose, sessionId, onCreated, auth }) => {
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

  const handleOptionCorrectChange = (index) => {
    const updated = [...options];
    updated[index].isCorrect = !updated[index].isCorrect;
    setOptions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title or question for this activity.');
      return;
    }

    if (activeMeta.hasOptions) {
      const validOptions = options.map((opt) => opt.optionText.trim()).filter(Boolean);
      if (validOptions.length < 2) {
        setError('Please provide at least 2 non-empty options.');
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const configObj = {
        resultsVisible,
        allowRevision,
        showCorrectAnswer,
        allowVoteRevision: allowRevision,
        excludePreviouslyPicked,
      };

      const payload = {
        type: selectedType,
        title: title.trim(),
        configJson: JSON.stringify(configObj),
      };

      if (activeMeta.hasOptions) {
        payload.options = options
          .filter((opt) => opt.optionText.trim().length > 0)
          .map((opt, idx) => ({
            optionText: opt.optionText.trim(),
            isCorrect: activeMeta.hasCorrectAnswer ? Boolean(opt.isCorrect) : false,
            displayOrder: idx + 1,
          }));
      }

      const created = await activityService.createActivity(sessionId, payload, auth);
      onCreated(created);
      onClose();
      // Reset form
      setTitle('');
      setOptions([
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
      ]);
    } catch (err) {
      setError(err.message || 'Failed to create activity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Classroom Activity" maxWidth="640px">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {/* Activity Type Selection Tabs */}
        <div className="space-y-2">
          <label className="font-label-sm text-label-sm uppercase font-bold text-text-primary tracking-wide">
            Select Activity Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ACTIVITY_TYPES.map((t) => {
              const isSelected = selectedType === t.type;
              return (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => setSelectedType(t.type)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary font-bold shadow-xs'
                      : 'border-border-neutral bg-surface text-text-secondary hover:bg-surface-container-low hover:text-text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px] mb-1">{t.iconName}</span>
                  <span className="font-label-sm text-label-sm leading-tight">{t.label}</span>
                </button>
              );
            })}
          </div>
          <p className="font-body-sm text-body-sm text-text-secondary mt-1">{activeMeta.desc}</p>
        </div>

        {/* Title or Question Prompt */}
        <div className="space-y-1.5">
          <label className="font-label-sm text-label-sm uppercase font-bold text-text-primary tracking-wide">
            {selectedType === 'MCQ' || selectedType === 'POLL' ? 'Question / Prompt' : 'Title / Instruction'} *
          </label>
          <input
            type="text"
            className="w-full px-3.5 py-2.5 rounded-lg border border-border-neutral bg-surface text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              selectedType === 'MCQ'
                ? 'e.g. Which layer of the OSI model does TCP belong to?'
                : selectedType === 'WORD_CLOUD'
                ? 'e.g. In one word, how would you describe microservices?'
                : selectedType === 'PRIORITIZATION'
                ? 'e.g. Rank the following software development principles by importance:'
                : selectedType === 'RANDOM_PICKER'
                ? 'e.g. Randomly select next student for presentation'
                : 'Enter your question or prompt...'
            }
            required
            maxLength={255}
          />
        </div>

        {/* Options for MCQ / Poll / Prioritization */}
        {activeMeta.hasOptions && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="font-label-sm text-label-sm uppercase font-bold text-text-primary tracking-wide">
                Options ({options.length})
              </label>
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-border-neutral bg-surface hover:bg-surface-container text-text-primary font-label-sm text-label-sm font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add Option</span>
              </button>
            </div>

            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="font-label-md text-label-md font-bold text-text-secondary w-6 text-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <input
                    type="text"
                    className="flex-1 px-3 py-2 rounded-lg border border-border-neutral bg-surface text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-sm text-body-sm"
                    value={opt.optionText}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    required
                  />

                  {activeMeta.hasCorrectAnswer && (
                    <button
                      type="button"
                      onClick={() => handleOptionCorrectChange(idx)}
                      title={opt.isCorrect ? 'Marked as correct answer' : 'Mark as correct answer'}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors ${
                        opt.isCorrect
                          ? 'border-success bg-success/15 text-success font-bold'
                          : 'border-border-neutral bg-surface text-text-secondary hover:bg-surface-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {opt.isCorrect ? 'check_circle' : 'circle'}
                      </span>
                      <span>{opt.isCorrect ? 'Correct' : 'Mark'}</span>
                    </button>
                  )}

                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-1.5 text-error hover:bg-error/10 rounded-md transition-colors"
                      title="Remove option"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Configuration flags */}
        <div className="bg-surface-container-low p-4 rounded-xl border border-border-neutral space-y-3">
          <div className="font-label-sm text-label-sm uppercase font-bold text-text-primary tracking-wide">
            Activity Settings
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2 font-body-sm text-body-sm text-text-primary cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-primary focus:ring-primary/20 accent-[#D97745]"
                checked={resultsVisible}
                onChange={(e) => setResultsVisible(e.target.checked)}
              />
              <span>Live Results Visible to Students</span>
            </label>

            {selectedType !== 'RANDOM_PICKER' && (
              <label className="flex items-center gap-2 font-body-sm text-body-sm text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-primary focus:ring-primary/20 accent-[#D97745]"
                  checked={allowRevision}
                  onChange={(e) => setAllowRevision(e.target.checked)}
                />
                <span>Allow Response Revision</span>
              </label>
            )}

            {selectedType === 'MCQ' && (
              <label className="flex items-center gap-2 font-body-sm text-body-sm text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-primary focus:ring-primary/20 accent-[#D97745]"
                  checked={showCorrectAnswer}
                  onChange={(e) => setShowCorrectAnswer(e.target.checked)}
                />
                <span>Reveal Correct Answer to Students</span>
              </label>
            )}

            {selectedType === 'RANDOM_PICKER' && (
              <label className="flex items-center gap-2 font-body-sm text-body-sm text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-primary focus:ring-primary/20 accent-[#D97745]"
                  checked={excludePreviouslyPicked}
                  onChange={(e) => setExcludePreviouslyPicked(e.target.checked)}
                />
                <span>Exclude Previously Picked Students</span>
              </label>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border-neutral bg-surface hover:bg-surface-container font-label-md text-label-md font-semibold text-text-primary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md font-bold shadow-xs active:scale-[0.98] transition-all flex items-center gap-2"
            disabled={loading}
          >
            {loading ? <Spinner size={16} color="white" /> : null}
            <span>{loading ? 'Creating...' : 'Create Activity'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { participantService } from '../../services/participantService';
import { wsService } from '../../services/websocketService';
import { Alert } from '../common/Alert';

export const ParticipantList = ({ sessionId, auth, onSendNudge, nudgeSent }) => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('ALL'); // 'ALL' or 'PENDING'

  const fetchParticipants = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await participantService.getSessionParticipants(sessionId, auth);
      setParticipants(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load participants');
    } finally {
      setLoading(false);
    }
  }, [sessionId, auth]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  // Real-time WebSocket subscription for live participant join/revocation
  useEffect(() => {
    if (!sessionId) return;

    const topic = `/topic/sessions/${sessionId}`;
    const unsubscribe = wsService.subscribe(topic, (event) => {
      if (event?.eventType === 'PARTICIPANT_JOINED') {
        fetchParticipants();
      } else if (event?.eventType === 'PARTICIPANT_REVOKED') {
        const revokedId = event.payload?.participantId;
        if (revokedId) {
          setParticipants((prev) => prev.filter((p) => p.id !== revokedId));
        } else {
          fetchParticipants();
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [sessionId, fetchParticipants]);

  const handleRevoke = async (participantId, displayName) => {
    if (!window.confirm(`Revoke access for student "${displayName}"? They will be removed from this session.`)) {
      return;
    }
    setRevokingId(participantId);
    try {
      await participantService.revokeParticipant(sessionId, participantId, auth);
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
    } catch (err) {
      alert(err.message || 'Failed to revoke participant');
    } finally {
      setRevokingId(null);
    }
  };

  const filtered = participants.filter((p) =>
    (p.displayName || '').toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div className="w-full bg-surface rounded-xl p-space-md shadow-sm border border-border-neutral">
      {/* Header of Stream */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-label-lg text-label-lg font-bold text-text-primary">Participant Stream</h3>
          <span className="px-2 py-0.5 rounded-full bg-surface-container text-text-secondary font-label-sm text-label-sm font-semibold">
            {participants.length} Online
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setFilterMode('ALL')}
            className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold transition-colors ${
              filterMode === 'ALL'
                ? 'bg-primary/10 text-primary'
                : 'text-text-secondary hover:bg-surface-container font-medium'
            }`}
            type="button"
          >
            All
          </button>
          <button
            onClick={() => setFilterMode('PENDING')}
            className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors ${
              filterMode === 'PENDING'
                ? 'bg-primary/10 text-primary font-bold'
                : 'text-text-secondary hover:bg-surface-container font-medium'
            }`}
            type="button"
          >
            Pending (0)
          </button>
          <button
            onClick={fetchParticipants}
            className="p-1 rounded text-text-secondary hover:text-text-primary"
            title="Refresh stream"
            type="button"
          >
            <span className={`material-symbols-outlined text-[18px] ${loading ? 'animate-spin' : ''}`}>
              refresh
            </span>
          </button>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Student Search Bar */}
      <div className="relative w-full mb-3">
        <span className="material-symbols-outlined absolute left-3 top-2.5 text-text-secondary text-[18px]">
          search
        </span>
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-low font-body-sm text-body-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:ring-1 focus:ring-primary border border-border-neutral"
          placeholder="Search student name or desk..."
          type="text"
        />
      </div>

      {/* Live Participant Stream Items */}
      {participants.length === 0 ? (
        <div className="py-6 text-center text-label-sm text-text-secondary bg-surface-container-low rounded-lg border border-dashed border-border-neutral">
          No students connected yet. Share Room PIN or project QR.
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-4 text-center text-label-sm text-text-secondary">
          No students match "{searchQuery}"
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
          {filtered.map((p, idx) => {
            const initials = p.displayName
              ? p.displayName
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              : 'ST';

            const bgClasses = [
              'bg-secondary-fixed text-on-secondary-fixed',
              'bg-primary-fixed text-on-primary-fixed',
              'bg-tertiary-fixed text-on-tertiary-fixed',
              'bg-surface-container-high text-primary',
            ];
            const avatarColor = bgClasses[idx % bgClasses.length];

            return (
              <div
                key={p.id}
                className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low/50 hover:bg-surface-container-low transition-colors border border-border-neutral/60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full ${avatarColor} font-label-md text-label-md font-bold flex items-center justify-center`}
                    >
                      {initials}
                    </div>
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-success ring-1 ring-surface"></span>
                  </div>
                  <div className="flex flex-col truncate">
                    <span className="font-label-md text-label-md font-bold text-text-primary truncate">
                      {p.displayName}
                    </span>
                    <span className="font-label-sm text-label-sm text-text-secondary">
                      Active Desk • Joined {p.joinedAt ? new Date(p.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'recently'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-success/10 text-success font-label-sm text-label-sm font-bold">
                    Connected
                  </span>
                  <button
                    onClick={() => handleRevoke(p.id, p.displayName)}
                    disabled={revokingId === p.id}
                    className="w-7 h-7 flex items-center justify-center rounded text-text-secondary hover:text-error hover:bg-surface transition-colors"
                    title="Revoke access"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {revokingId === p.id ? 'sync' : 'person_remove'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Broadcast Alert to Class (Stitch zip_2 design) */}
      <div className="mt-3 pt-3 flex items-center justify-between bg-surface-container-low rounded-lg p-2.5 border border-border-neutral">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[18px]">campaign</span>
          <span className="font-label-md text-label-md text-text-primary font-medium">
            Broadcast reminder to all desks
          </span>
        </div>
        <button
          onClick={onSendNudge}
          className="px-2.5 py-1 rounded bg-surface hover:bg-surface-container font-label-sm text-label-sm font-bold text-text-primary shadow-xs transition-all border border-border-neutral"
          type="button"
        >
          {nudgeSent ? 'Nudge Sent!' : 'Nudge'}
        </button>
      </div>
    </div>
  );
};

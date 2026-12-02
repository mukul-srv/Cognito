import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useFocusTimer } from '../hooks/useFocusTimer';

const FocusPopup: React.FC = () => {
  const { addFocusSession } = useApp();
  const { addToast } = useToast();

  const {
    timer,
    secondsLeft,
    timerLabel,
    start,
    pause,
    reset,
  } = useFocusTimer({
    onFocusComplete: (state) => {
      addFocusSession(state.task, state.focusMinutes, state.breakMinutes);
      addToast('Focus round complete. Time for a short break.', 'success');
    },
    onBreakComplete: () => {
      addToast('Break complete. Back to deep work.', 'info');
    },
  });

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');

    return () => {
      document.documentElement.classList.remove('light');
    };
  }, []);

  const phaseLabel = timer.phase === 'focus' ? 'Deep Focus' : 'Recharge';
  const canResume = !timer.isRunning && secondsLeft > 0;
  const totalSeconds = (timer.phase === 'focus' ? timer.focusMinutes : timer.breakMinutes) * 60;
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(100, ((totalSeconds - secondsLeft) / totalSeconds) * 100)) : 0;

  return (
    <div className="focus-popup-page flex min-h-screen items-center justify-center overflow-hidden p-4 text-swiss-ink">
      <div className="focus-popup-card w-full max-w-sm border-2 border-swiss-ink bg-white p-6">
        <div className="focus-popup-header mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="mono-label text-swiss-red">COGNITO / FOCUS FLOW</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{phaseLabel}</h1>
          </div>
          <button
            onClick={() => window.close()}
            className="swiss-btn-muted p-2"
            aria-label="Close popup"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="focus-popup-clock-panel border border-swiss-ink bg-swiss-bg p-5 text-center">
          <div className="focus-popup-clock mx-auto mb-5 flex h-36 w-36 items-center justify-center" style={{ '--timer-progress': `${progress}%` } as React.CSSProperties}>
            <div className="focus-popup-clock-face">
              <p className="mono-label">{timer.phase === 'focus' ? 'FOCUS' : 'BREAK'}</p>
              <p className="mt-2 text-4xl font-bold tracking-tight">{timerLabel}</p>
            </div>
          </div>

          <div className="focus-popup-task space-y-2">
            <p className="text-sm font-semibold text-on-surface">{timer.task || 'Deep Work Session'}</p>
            <p className="mono-label">{timer.focusMinutes}m focus <span>/</span> {timer.breakMinutes}m break</p>
            <span className={`focus-live-state ${timer.isRunning ? 'is-running' : ''}`}><i />{timer.isRunning ? 'Running' : 'Paused'}</span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <button
            onClick={() => {
              if (canResume) {
                start({
                  task: timer.task,
                  focusMinutes: timer.focusMinutes,
                  breakMinutes: timer.breakMinutes,
                  resumeCurrentPhase: true,
                });
              }
            }}
            disabled={!canResume}
            className="swiss-btn px-3 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Resume
          </button>
          <button
            onClick={pause}
            className="swiss-btn px-3 py-3 text-sm"
          >
            Pause
          </button>
          <button
            onClick={reset}
            className="swiss-btn-primary px-3 py-3 text-sm"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default FocusPopup;

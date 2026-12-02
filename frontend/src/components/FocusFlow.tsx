import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useFocusTimer } from '../hooks/useFocusTimer';

const FocusFlow: React.FC = () => {
  const { focusSessions, addFocusSession, clearFocusSessions } = useApp();
  const { addToast } = useToast();
  const { timer, secondsLeft, timerLabel, start, pause, reset } = useFocusTimer({
    onFocusComplete: (state) => {
      addFocusSession(state.task, state.focusMinutes, state.breakMinutes);
      addToast('Focus round complete. Time for a short break.', 'success');
    },
    onBreakComplete: () => addToast('Break complete. Back to deep work.', 'info'),
  });
  const [task, setTask] = useState(timer.task);
  const [focusMinutes, setFocusMinutes] = useState(timer.focusMinutes);
  const [breakMinutes, setBreakMinutes] = useState(timer.breakMinutes);

  useEffect(() => {
    if (timer.isRunning) return;
    setTask(timer.task);
    setFocusMinutes(timer.focusMinutes);
    setBreakMinutes(timer.breakMinutes);
  }, [timer.breakMinutes, timer.focusMinutes, timer.isRunning, timer.task]);

  const totalSeconds = (timer.phase === 'focus' ? timer.focusMinutes : timer.breakMinutes) * 60;
  const progress = useMemo(() => totalSeconds <= 0 ? 0 : Math.max(0, Math.min(100, ((totalSeconds - secondsLeft) / totalSeconds) * 100)), [secondsLeft, totalSeconds]);
  const canResume = !timer.isRunning && secondsLeft > 0;
  const openPopup = () => {
    const popup = window.open('/focus-popup', 'cognito-focus-popup', 'popup=yes,width=420,height=560,left=80,top=80,resizable=yes');
    if (!popup) {
      addToast('Popup blocked by the browser. Please allow popups for Cognito.', 'warning');
      return;
    }
    popup.focus();
  };

  return (
    <div className="library-tool-page library-focus-page focus-tool-page">
      <header className="focus-tool-header">
        <div><p className="tool-eyebrow">METHOD / DEEP WORK</p><h2>Focus Flow</h2><p>Set an intention, choose a rhythm, and make room for focused work.</p></div>
        <button type="button" onClick={openPopup} className="swiss-btn focus-popup-action"><span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>Open popup timer</button>
      </header>

      <div className="focus-tool-grid">
        <section className="focus-config-panel" aria-label="Focus session settings">
          <div className="tool-section-heading"><span className="tool-section-number">01</span><div><p className="tool-eyebrow">PREPARE YOUR SESSION</p><h3>Set your intention</h3></div></div>
          <label htmlFor="focus-task">What will you work on?</label>
          <input id="focus-task" type="text" value={task} onChange={(event) => setTask(event.target.value)} placeholder="Name one task to focus on" />
          <div className="focus-duration-grid">
            <div><label htmlFor="focus-minutes">Focus / minutes</label><input id="focus-minutes" type="number" min={5} max={90} value={focusMinutes} onChange={(event) => setFocusMinutes(Math.min(90, Math.max(5, Number(event.target.value) || 25)))} /></div>
            <div><label htmlFor="break-minutes">Break / minutes</label><input id="break-minutes" type="number" min={1} max={30} value={breakMinutes} onChange={(event) => setBreakMinutes(Math.min(30, Math.max(1, Number(event.target.value) || 5)))} /></div>
          </div>
          <div className="focus-control-row">
            <button type="button" onClick={() => start({ task, focusMinutes, breakMinutes })} className="swiss-btn-primary">Start new session</button>
            <button type="button" onClick={() => canResume && start({ task, focusMinutes, breakMinutes, resumeCurrentPhase: true })} disabled={!canResume} className="swiss-btn">Resume</button>
            <button type="button" onClick={pause} className="swiss-btn">Pause</button>
            <button type="button" onClick={reset} className="swiss-btn-muted">Reset</button>
          </div>
        </section>

        <section className="focus-timer-panel" aria-label="Current timer">
          <div className="tool-section-heading"><span className="tool-section-number">02</span><div><p className="tool-eyebrow">CURRENT INTERVAL</p><h3>{timer.phase === 'focus' ? 'Deep focus' : 'Break time'}</h3></div><span className={`focus-live-state ${timer.isRunning ? 'is-running' : ''}`}><i />{timer.isRunning ? 'Running' : 'Paused'}</span></div>
          <div className="focus-clock-area">
            <div className="focus-clock" style={{ '--timer-progress': `${progress}%` } as React.CSSProperties}>
              <div><span>{timer.phase === 'focus' ? 'FOCUS' : 'BREAK'}</span><strong>{timerLabel}</strong></div>
            </div>
            <div className="focus-clock-meta"><p className="focus-task-name">{timer.task || task || 'Deep work session'}</p><p>{timer.focusMinutes} min focus <span>/</span> {timer.breakMinutes} min break</p><p className="focus-cycle-count">{String(timer.completedCycles).padStart(2, '0')} completed cycles</p></div>
          </div>
        </section>
      </div>

      <section className="focus-history-panel">
        <div className="focus-history-heading"><div><p className="tool-eyebrow">YOUR RECENT WORK</p><h3>Completed sessions <span>{String(focusSessions.length).padStart(2, '0')}</span></h3></div><button type="button" onClick={clearFocusSessions} className="swiss-btn-muted">Clear history</button></div>
        {focusSessions.length === 0 ? <div className="tool-empty-inline"><span className="material-symbols-outlined" aria-hidden="true">history</span><p>No completed sessions yet. Finish a focus block and it will be recorded here.</p></div> : (
          <div className="focus-session-list">{focusSessions.slice(0, 8).map((session, index) => <article key={session.id} className="focus-session-row"><span className="focus-session-index">{String(index + 1).padStart(2, '0')}</span><div className="focus-session-main"><strong>{session.task || 'Untitled session'}</strong><span>{session.completedAt.toLocaleString()}</span></div><span className="focus-session-length">{session.focusMinutes}m <i>FOCUS</i><b>/</b>{session.breakMinutes}m <i>BREAK</i></span></article>)}</div>
        )}
      </section>
    </div>
  );
};

export default FocusFlow;

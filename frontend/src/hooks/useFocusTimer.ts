import { useCallback, useEffect, useMemo, useState } from 'react';
import { FocusPhase } from '../types';
import { useApiStorageNamespace } from '../auth/ApiAuthContext';

export interface FocusTimerState {
  task: string;
  focusMinutes: number;
  breakMinutes: number;
  phase: FocusPhase;
  isRunning: boolean;
  remainingSeconds: number;
  phaseEndsAt: number | null;
  completedCycles: number;
}

interface StartOptions {
  task: string;
  focusMinutes: number;
  breakMinutes: number;
  resumeCurrentPhase?: boolean;
}

interface UseFocusTimerOptions {
  onFocusComplete?: (state: FocusTimerState) => void;
  onBreakComplete?: (state: FocusTimerState) => void;
}

const STORAGE_KEY = 'cognito_focus_timer_state_v1';
const EVENT_NAME = 'cognito-focus-timer-change';

const DEFAULT_STATE: FocusTimerState = {
  task: '',
  focusMinutes: 25,
  breakMinutes: 5,
  phase: 'focus',
  isRunning: false,
  remainingSeconds: 25 * 60,
  phaseEndsAt: null,
  completedCycles: 0,
};

const isBrowser = typeof window !== 'undefined';

const clampSeconds = (value: number) => Math.max(0, Math.round(value));

const getStorageKey = (namespace: string) => namespace === 'demo' ? STORAGE_KEY : `${STORAGE_KEY}:${namespace}`;

export const readFocusTimerState = (namespace = 'demo'): FocusTimerState => {
  if (!isBrowser) return DEFAULT_STATE;

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(getStorageKey(namespace));
  } catch {
    return DEFAULT_STATE;
  }
  if (!raw) return DEFAULT_STATE;

  try {
    const parsed = JSON.parse(raw) as Partial<FocusTimerState>;
    if (
      typeof parsed.task !== 'string' ||
      !Number.isFinite(parsed.focusMinutes) || (parsed.focusMinutes ?? 0) <= 0 ||
      !Number.isFinite(parsed.breakMinutes) || (parsed.breakMinutes ?? 0) < 0 ||
      (parsed.phase !== 'focus' && parsed.phase !== 'break') ||
      typeof parsed.isRunning !== 'boolean' ||
      !Number.isFinite(parsed.remainingSeconds) || (parsed.remainingSeconds ?? -1) < 0 ||
      (parsed.phaseEndsAt !== null && parsed.phaseEndsAt !== undefined && !Number.isFinite(parsed.phaseEndsAt)) ||
      !Number.isInteger(parsed.completedCycles) || (parsed.completedCycles ?? -1) < 0
    ) return DEFAULT_STATE;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      remainingSeconds: clampSeconds(parsed.remainingSeconds ?? DEFAULT_STATE.remainingSeconds),
      phaseEndsAt: parsed.phaseEndsAt ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
};

export const getSecondsLeft = (state: FocusTimerState, now = Date.now()) => {
  if (!state.isRunning || !state.phaseEndsAt) {
    return clampSeconds(state.remainingSeconds);
  }

  return clampSeconds(Math.ceil((state.phaseEndsAt - now) / 1000));
};

const writeFocusTimerState = (state: FocusTimerState, namespace = 'demo') => {
  if (!isBrowser) return;

  try {
    window.localStorage.setItem(getStorageKey(namespace), JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { state, namespace } }));
  } catch (error) {
    console.warn('Could not save the focus timer state.', error);
  }
};

const getNextPhaseState = (state: FocusTimerState, now = Date.now()): FocusTimerState => {
  if (state.phase === 'focus') {
    return {
      ...state,
      phase: 'break',
      isRunning: true,
      remainingSeconds: state.breakMinutes * 60,
      phaseEndsAt: now + state.breakMinutes * 60 * 1000,
      completedCycles: state.completedCycles + 1,
    };
  }

  return {
    ...state,
    phase: 'focus',
    isRunning: true,
    remainingSeconds: state.focusMinutes * 60,
    phaseEndsAt: now + state.focusMinutes * 60 * 1000,
  };
};

export const advanceFocusTimerIfNeeded = (now = Date.now(), namespace = 'demo') => {
  const snapshot = readFocusTimerState(namespace);
  if (!snapshot.isRunning || !snapshot.phaseEndsAt || snapshot.phaseEndsAt > now) {
    return { state: snapshot, transition: null as FocusPhase | null };
  }

  const latest = readFocusTimerState(namespace);
  if (
    !latest.isRunning ||
    latest.phase !== snapshot.phase ||
    latest.phaseEndsAt !== snapshot.phaseEndsAt
  ) {
    return { state: latest, transition: null as FocusPhase | null };
  }

  const next = getNextPhaseState(snapshot, now);
  writeFocusTimerState(next, namespace);
  return { state: next, transition: snapshot.phase };
};

export const useFocusTimer = (options: UseFocusTimerOptions = {}) => {
  const { onFocusComplete, onBreakComplete } = options;
  const storageNamespace = useApiStorageNamespace();
  const storageKey = getStorageKey(storageNamespace);
  const [timer, setTimer] = useState<FocusTimerState>(() => readFocusTimerState(storageNamespace));

  const sync = useCallback(() => {
    setTimer(readFocusTimerState(storageNamespace));
  }, [storageNamespace]);

  useEffect(() => {
    sync();

    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === storageKey) {
        sync();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(EVENT_NAME, sync as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(EVENT_NAME, sync as EventListener);
    };
  }, [storageKey, sync]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const { state, transition } = advanceFocusTimerIfNeeded(Date.now(), storageNamespace);
      setTimer(state);

      if (transition === 'focus') onFocusComplete?.(state);
      if (transition === 'break') onBreakComplete?.(state);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [onBreakComplete, onFocusComplete, storageNamespace]);

  const start = useCallback((options: StartOptions) => {
    const now = Date.now();
    const current = readFocusTimerState(storageNamespace);
    const nextPhase = options.resumeCurrentPhase ? current.phase : 'focus';
    const remainingSeconds = options.resumeCurrentPhase
      ? Math.max(1, getSecondsLeft(current, now))
      : options.focusMinutes * 60;

    const next: FocusTimerState = {
      task: options.task.trim() || 'Deep Work Session',
      focusMinutes: options.focusMinutes,
      breakMinutes: options.breakMinutes,
      phase: nextPhase,
      isRunning: true,
      remainingSeconds,
      phaseEndsAt: now + remainingSeconds * 1000,
      completedCycles: options.resumeCurrentPhase ? current.completedCycles : 0,
    };

    writeFocusTimerState(next, storageNamespace);
    setTimer(next);
  }, [storageNamespace]);

  const pause = useCallback(() => {
    const snapshot = readFocusTimerState(storageNamespace);
    const next: FocusTimerState = {
      ...snapshot,
      isRunning: false,
      remainingSeconds: getSecondsLeft(snapshot),
      phaseEndsAt: null,
    };

    writeFocusTimerState(next, storageNamespace);
    setTimer(next);
  }, [storageNamespace]);

  const reset = useCallback(() => {
    const snapshot = readFocusTimerState(storageNamespace);
    const next: FocusTimerState = {
      ...snapshot,
      phase: 'focus',
      isRunning: false,
      remainingSeconds: snapshot.focusMinutes * 60,
      phaseEndsAt: null,
      completedCycles: 0,
    };

    writeFocusTimerState(next, storageNamespace);
    setTimer(next);
  }, [storageNamespace]);

  const secondsLeft = getSecondsLeft(timer);
  const timerLabel = useMemo(() => {
    const mm = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const ss = (secondsLeft % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  }, [secondsLeft]);

  return {
    timer,
    secondsLeft,
    timerLabel,
    start,
    pause,
    reset,
    sync,
  };
};

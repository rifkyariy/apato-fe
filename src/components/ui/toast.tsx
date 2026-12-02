'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { feedbackIcons, type FeedbackTone } from './alert';
import { cn } from './cn';
import { CloseIcon } from './icons';

type Toast = { id: number; tone: FeedbackTone; title?: string; message: string; duration: number };
type ToastInput = { tone?: FeedbackTone; title?: string; message: string; duration?: number };

const ToastContext = createContext<((t: ToastInput) => void) | null>(null);

export type ConfirmInput = { title: string; message: ReactNode; confirmLabel?: string; cancelLabel?: string; tone?: 'danger' | 'warning' | 'info' };
type Confirm = ConfirmInput & { resolve: (ok: boolean) => void };
const ConfirmContext = createContext<((c: ConfirmInput) => Promise<boolean>) | null>(null);

/** Asks in a toast instead of `window.confirm`: `if (!(await confirm({...}))) return;` */
export function useConfirm(): (c: ConfirmInput) => Promise<boolean> {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm harus dipakai di dalam <ToastProvider>.');
  return ctx;
}

export function useToast(): (t: ToastInput) => void {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus dipakai di dalam <ToastProvider>.');
  }
  return ctx;
}

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<Confirm | null>(null);
  const ask = useCallback((c: ConfirmInput) => new Promise<boolean>((resolve) => {
    setQuestion((prev) => { prev?.resolve(false); return { ...c, resolve }; });
  }), []);
  const answer = (ok: boolean) => { question?.resolve(ok); setQuestion(null); };
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const push = useCallback((t: ToastInput) => {
    // ponytail: max 3 toasts, oldest dropped.
    setToasts((all) => [...all.slice(-2), { id: nextId++, tone: t.tone ?? 'info', title: t.title, message: t.message, duration: t.duration ?? 5000 }]);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      <ConfirmContext.Provider value={ask}>
        {children}
        <div className="ap-toaster" aria-live="polite" aria-relevant="additions">
          {toasts.map((t) => <ToastItem key={t.id} toast={t} onClose={() => dismiss(t.id)} />)}
          {question && <ConfirmToast question={question} onAnswer={answer} />}
        </div>
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || toast.duration <= 0) {
      return;
    }
    const timer = setTimeout(onClose, toast.duration);
    return () => clearTimeout(timer);
  }, [paused, toast.duration, onClose]);

  const Icon = feedbackIcons[toast.tone];
  return (
    <div
      className={cn('ap-toast', `ap-toast--${toast.tone}`)}
      role={toast.tone === 'danger' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon className="ap-toast__icon" />
      <div className="ap-toast__body">
        {toast.title && <strong className="ap-toast__title">{toast.title}</strong>}
        {toast.message}
      </div>
      <button type="button" className="ap-toast__close" onClick={onClose} aria-label="Tutup notifikasi">
        <CloseIcon width={16} height={16} />
      </button>
    </div>
  );
}

function ConfirmToast({ question, onAnswer }: { question: Confirm; onAnswer: (ok: boolean) => void }) {
  const tone = question.tone ?? 'danger';
  const Icon = feedbackIcons[tone];
  return (
    <div className={cn('ap-toast ap-toast--confirm', `ap-toast--${tone}`)} role="alertdialog" aria-label={question.title}
      onKeyDown={(e) => e.key === 'Escape' && onAnswer(false)}>
      <Icon className="ap-toast__icon" />
      <div className="ap-toast__body">
        <strong className="ap-toast__title">{question.title}</strong>
        {question.message}
        <div className="ap-toast__actions">
          <button type="button" className="ap-btn ap-btn--sm ap-btn--soft" onClick={() => onAnswer(false)}>{question.cancelLabel ?? 'Batal'}</button>
          <button type="button" autoFocus className={cn('ap-btn ap-btn--sm', tone === 'danger' && 'ap-btn--danger')} onClick={() => onAnswer(true)}>
            {question.confirmLabel ?? 'Ya, lanjutkan'}
          </button>
        </div>
      </div>
    </div>
  );
}

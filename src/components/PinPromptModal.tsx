import { useState } from 'react';
import { Lock, X } from 'lucide-react';

interface PinPromptModalProps {
  title: string;
  expectedPin: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PinPromptModal({
  title,
  expectedPin,
  onSuccess,
  onCancel,
}: PinPromptModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      onSuccess();
    } else {
      setError('Incorrect PIN. Default demo PIN is 1234.');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-xs bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 rounded-xl p-6 text-slate-900 dark:text-white"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-display font-semibold text-base">Parental Lock</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-600 dark:text-white/65 mb-4">
          Enter your 4-digit PIN to unlock <span className="font-medium">{title}</span>.
        </p>
        <input
          type="password"
          inputMode="numeric"
          maxLength={6}
          autoFocus
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setError('');
          }}
          placeholder="••••"
          className="w-full text-center font-mono-tabular text-xl tracking-[0.4em] px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/15 focus:outline-none focus:border-[var(--accent)]"
        />
        {error && <p className="text-xs text-rose-500 mt-2">{error}</p>}
        <div className="flex items-center gap-2 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 text-slate-700 dark:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
          >
            Unlock
          </button>
        </div>
      </form>
    </div>
  );
}

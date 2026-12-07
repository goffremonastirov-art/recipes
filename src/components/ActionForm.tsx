"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/app/actions";

type Props = {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  className?: string;
  /** очищати форму після успіху (для форм створення) */
  resetOnSuccess?: boolean;
  successText?: string;
  children: React.ReactNode;
};

export function ActionForm({ action, submitLabel, className, resetOnSuccess = true, successText, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  // keep typed values on validation errors; clear the form only after success
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && successText && !pending && <p className="text-sm text-green-700">{successText}</p>}
      <button type="submit" className="btn" disabled={pending}>
        {pending ? "Зачекайте…" : submitLabel}
      </button>
    </form>
  );
}

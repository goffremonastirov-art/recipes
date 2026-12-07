"use client";

import { useTransition } from "react";

type Props = {
  action: () => Promise<void>;
  confirmText: string;
  disabled?: boolean;
  title?: string;
};

export function DeleteButton({ action, confirmText, disabled, title }: Props) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="btn-danger"
      disabled={disabled || pending}
      title={title}
      onClick={() => {
        if (confirm(confirmText)) start(() => action());
      }}
    >
      {pending ? "Видаляю…" : "Видалити"}
    </button>
  );
}

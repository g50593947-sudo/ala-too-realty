"use client";

import { useRef, useTransition } from "react";

/** Удаление с подтверждением в аккуратном окне вместо системного */
export function DeleteButton({ action, id, confirmText, label = "Удалить" }: { action: (fd: FormData) => Promise<void>; id: number; confirmText: string; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn !px-4 !py-2.5 text-sm text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50">{label}</button>
      <dialog ref={dialog} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} aria-label="Подтвердите удаление" className="ask w-[min(92vw,420px)] rounded-3xl bg-white p-7 text-center shadow-lift">
        <span aria-hidden className="mx-auto grid h-14 w-14 animate-shake place-items-center rounded-full bg-red-50 text-2xl font-bold text-red-600">!</span>
        <p className="mt-4 text-lg font-semibold text-graphite-900">{confirmText}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn-outline !px-3">Отмена</button>
          <button
            type="button"
            disabled={pending}
            onClick={() => start(async () => {
              const fd = new FormData();
              fd.set("id", String(id));
              await action(fd);
              dialog.current?.close();
            })}
            className="btn bg-red-600 !px-3 text-white hover:bg-red-700"
          >
            {pending ? "Удаляем…" : "Удалить"}
          </button>
        </div>
      </dialog>
    </>
  );
}

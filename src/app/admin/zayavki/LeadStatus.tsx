"use client";

import { useOptimistic, useTransition } from "react";
import { updateLeadStatusAction } from "../actions";

const STATUSES = { new: "Новая", in_progress: "В работе", done: "Завершена" } as const;
const TONE: Record<string, string> = { new: "bg-red-500 text-white", in_progress: "bg-gold-500 text-graphite-950", done: "bg-green-600 text-white" };

/** Статус заявки меняется одним нажатием и сохраняется сразу */
export function LeadStatus({ id, status }: { id: number; status: string }) {
  const [current, setCurrent] = useOptimistic(status);
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label="Статус заявки" className={`flex rounded-full bg-milk-100 p-1 transition ${pending ? "opacity-70" : ""}`}>
      {Object.entries(STATUSES).map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={current === v}
          disabled={pending}
          onClick={() => {
            if (v === current) return;
            start(async () => {
              setCurrent(v);
              const fd = new FormData();
              fd.set("id", String(id));
              fd.set("status", v);
              await updateLeadStatusAction(fd);
            });
          }}
          className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition duration-300 active:scale-95 ${current === v ? TONE[v] : "text-graphite-600 hover:text-graphite-950"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

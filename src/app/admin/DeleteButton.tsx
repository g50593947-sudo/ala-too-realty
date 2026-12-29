"use client";

export function DeleteButton({ action, id, confirmText, label = "Удалить" }: { action: (fd: FormData) => Promise<void>; id: number; confirmText: string; label?: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn !px-4 !py-2.5 text-sm text-red-600 ring-1 ring-red-200 hover:bg-red-50">{label}</button>
    </form>
  );
}

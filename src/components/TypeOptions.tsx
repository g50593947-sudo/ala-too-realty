import { PROPERTY_TYPES } from "@/lib/site";

/** Категории для <select>: отдельно продажа, отдельно аренда */
export function TypeOptions({ by }: { by: "slug" | "value" }) {
  return (
    <>
      {([["sale", "Продажа"], ["rent", "Аренда"]] as const).map(([deal, label]) => (
        <optgroup key={deal} label={label}>
          {PROPERTY_TYPES.filter((t) => t.deal === deal).map((t) => <option key={t.value} value={t[by]}>{t.plural}</option>)}
        </optgroup>
      ))}
    </>
  );
}

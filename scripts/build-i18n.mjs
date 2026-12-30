// Собирает переводы: i18n/*.txt → src/i18n/*.json. Запуск: npm run i18n
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const LANGS = ["ky", "en", "tr", "zh", "de", "fr", "ar"];
const out = Object.fromEntries(LANGS.map((l) => [l, { exact: {}, patterns: [], places: [], names: [] }]));
const seen = new Map();
const errors = [];

for (const file of readdirSync("i18n").filter((f) => f.endsWith(".txt")).sort()) {
  readFileSync(`i18n/${file}`, "utf8").split("\n").forEach((raw, i) => {
    const where = `${file}:${i + 1}`;
    if (!raw.trim() || raw.startsWith("//")) return;
    const place = raw.startsWith("~");
    const [ru, ...tr] = (place ? raw.slice(1) : raw).split("¦").map((s) => s.trim());
    if (!tr.length) return LANGS.forEach((l) => out[l].names.push(ru));
    if (tr.length !== LANGS.length) return errors.push(`${where}: нужно 8 столбцов, а здесь ${tr.length + 1}`);
    const id = (place ? "~" : "") + ru;
    if (seen.has(id)) {
      if (seen.get(id) !== raw) errors.push(`${where}: «${ru}» уже переведено иначе`);
      return;
    }
    seen.set(id, raw);
    // «Телефон *»: звёздочка обязательного поля, а не «любой текст»
    const required = ru.endsWith(" *") && tr.every((t) => t.endsWith(" *"));
    const holes = required ? 0 : (ru.match(/[#*]/g) ?? []).length;
    // Часть можно опустить, но только сразу во всех языках
    const dropped = (n) => tr.every((t) => !t.includes(`$${n}`));
    tr.forEach((text, k) => {
      const lang = LANGS[k];
      if (!text) errors.push(`${where}: пустой перевод (${lang})`);
      for (const [, n] of text.matchAll(/\$(\d)/g)) if (holes && Number(n) > holes) errors.push(`${where}: лишний $${n} (${lang})`);
      for (let n = 1; n <= holes; n++) if (!text.includes(`$${n}`) && !dropped(n)) errors.push(`${where}: потерян $${n} (${lang})`);
      if (lang !== "ky" && /[а-яё]/i.test(text)) errors.push(`${where}: русские буквы в переводе (${lang}): ${text}`);
      if (place) out[lang].places.push([ru, text]);
      else if (holes) out[lang].patterns.push([ru, text]);
      else out[lang].exact[ru] = text;
    });
  });
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
for (const l of LANGS) writeFileSync(`src/i18n/${l}.json`, JSON.stringify(out[l]) + "\n");
console.log(`Готово: ${seen.size} текстов на ${LANGS.length} языках`);

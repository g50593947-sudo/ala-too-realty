/** Кириллица латиницей: для названий улиц, районов и имён, у которых нет перевода */
const BASE: Record<string, string> = {
  дж: "j", а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", ң: "ng", о: "o", ө: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};
const TURKISH: Record<string, string> = { дж: "c", ж: "c", х: "h", ч: "ç", ш: "ş", щ: "şç", ы: "ı", ө: "ö", ү: "ü" };

export function translit(text: string, lang = "en") {
  const map = lang === "tr" ? { ...BASE, ...TURKISH } : BASE;
  return text
    .replace(/кий(?![а-яё])/gi, "ки")
    .replace(/ый(?![а-яё])/gi, "ы")
    .replace(/дж|[а-яёңөү]/gi, (c) => {
      const out = map[c.toLowerCase()] ?? c;
      if (c[0] === c[0].toLowerCase()) return out;
      return out.charAt(0).toUpperCase() + out.slice(1);
    });
}

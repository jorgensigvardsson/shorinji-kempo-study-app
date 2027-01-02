import { createContext } from "react";

export type Language = "ja" | "sv" | "en" | "tr" | "es" | "fr" | "fi";

export interface Translations {
  [lang: string]: { [text: string]: string; }
}

interface Options {
  capitalize?: boolean;
  params?: string[];
}

const languageLookupCache = new WeakMap<Translations, Map<Language, Map<string, string>>>();

export const i18n = (translations: Translations, lang: Language, text: string | number, options?: Options): string => {
  if (typeof text === "number") {
    if (lang === "ja" && text >= 0 && Number.isInteger(text)) {
      return numberToKanji(text);
    } else {
      return text.toString();
    }
  }

  if (!(lang in translations))
    return postProcess(lang, text, options);

  // A key written exactly like this wins; otherwise case does not matter. Some words
  // have one entry as a label and another for use mid-sentence ("Träning", "träning").
  const source = text.toString();
  const exact = Object.hasOwn(translations[lang], source) ? translations[lang][source] : undefined;
  const translated = exact ?? getLanguageLookup(translations, lang).get(normalizeLookupKey(source, lang));
  if (translated !== undefined)
    return postProcess(lang, translated, options);

  return postProcess(lang, text, options);
}

const postProcess = (lang: Language, text: string, options?: Options): string => {
  let result = options?.params
    ? text.replace(/\{(\d+)\}/g, (_, i) => options.params![parseInt(i)] ?? `{${i}}`)
    : text;

  if (lang === "ja")
    return result;

  if (options?.capitalize)
    return capitalizeFirstCharacter(result, lang);

  return result;
}

const getLocale = (lang: Language): string => {
  switch (lang) {
    case "sv":
      return "sv-SE";
    case "en":
      return "en-US";
    case "tr":
      return "tr-TR";
    case "es":
      return "es-ES";
    case "fr":
      return "fr-FR";
    case "fi":
      return "fi-FI";
    default:
      return "ja-JP";
  }
}

const normalizeLookupKey = (text: string, lang: Language): string => {
  return text.toLocaleLowerCase(getLocale(lang));
}

const getLanguageLookup = (translations: Translations, lang: Language): Map<string, string> => {
  let translationsCache = languageLookupCache.get(translations);
  if (!translationsCache) {
    translationsCache = new Map<Language, Map<string, string>>();
    languageLookupCache.set(translations, translationsCache);
  }

  const cachedLanguageLookup = translationsCache.get(lang);
  if (cachedLanguageLookup)
    return cachedLanguageLookup;

  const languageEntries = translations[lang] ?? {};
  const languageLookup = new Map<string, string>();
  for (const [key, value] of Object.entries(languageEntries)) {
    languageLookup.set(normalizeLookupKey(key, lang), value);
  }

  translationsCache.set(lang, languageLookup);
  return languageLookup;
}

const capitalizeFirstCharacter = (text: string, lang: Language): string => {
  if (text.length === 0)
    return text;

  const match = text.match(/^\s*\S/);
  if (!match)
    return text;

  const firstChar = match[0][match[0].length - 1];
  const index = text.indexOf(firstChar);
  if (index < 0)
    return text;

  const upper = firstChar.toLocaleUpperCase(getLocale(lang));
  return text.slice(0, index) + upper + text.slice(index + firstChar.length);
}

export const japanese = (translations: Translations, text: string | number): string => {
  return i18n(translations, "ja", text);
}

const digits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const units = ["", "十", "百", "千"];
const bigUnits = ["", "万", "億", "兆"];

export const numberToKanji = (n: number): string => {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error("Input must be a natural number");
  }
  if (n === 0) return digits[0];

  let result = "";
  let bigUnitIndex = 0;

  while (n > 0) {
    const chunk = n % 10000;
    if (chunk !== 0) {
      result = chunkToKanji(chunk) + bigUnits[bigUnitIndex] + result;
    }
    n = Math.floor(n / 10000);
    bigUnitIndex++;
  }

  return result;

  function chunkToKanji (n: number): string {
    let result = "";
    let unitIndex = 0;

    while (n > 0) {
      const digit = n % 10;
      if (digit !== 0) {
        result =
          (digit === 1 && unitIndex > 0 ? "" : digits[digit]) +
          units[unitIndex] +
          result;
      }
      n = Math.floor(n / 10);
      unitIndex++;
    }

    return result;
  }
}

export interface Translator {
  get currentLanguage(): Language;
  get isJapanese(): boolean;
  translate(text: string | number, options?: Options): string;
  // Japanese and English are the two languages the app can ask for regardless of
  // which one the reader has chosen, and they are exactly the two whose sections load
  // with the app. There is deliberately no way to ask for an arbitrary language: the
  // rest arrive on demand, and a caller that named one before it landed would get the
  // Swedish source text back with nothing to say it had.
  english(text: string | number, options?: Options): string;
  japanese(text: string | number): string;
}

export class TranslatorImplementation {
  constructor(private translations: Translations, public currentLanguage: Language) {

  }

  get isJapanese(): boolean {
    return this.currentLanguage === "ja";
  }

  english(text: string | number, options?: Options): string {
    return i18n(this.translations, "en", text, options);
  }

  translate(text: string | number, options?: Options): string {
    return i18n(this.translations, this.currentLanguage, text, options);
  }

  japanese(text: string | number): string {
    return japanese(this.translations, text);
  }
}

export const noTranslate = (text: string): string => text;

export const TranslationsContext = createContext<Translations>({ });
export const TranslatorContext = createContext<Translator>(new TranslatorImplementation({}, "sv"));

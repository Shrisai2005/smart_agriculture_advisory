
import en from './en.json';
import hi from './hi.json';
import kn from './kn.json';

export const languages = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिंदी (Hindi)" },
  { value: "kn", label: "ಕನ್ನಡ (Kannada)" },
] as const;

export type Language = typeof languages[number]['value'];

const translations = {
  en,
  hi,
  kn,
};

export function getTranslation(language: Language) {
  return translations[language];
}

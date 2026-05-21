export interface LanguageDetails {
  translation: string;
  pronunciation: string;
  note: string;
}

export interface TranslationResult {
  english: LanguageDetails;
  japanese: LanguageDetails;
  chinese: LanguageDetails;
}

export interface PresetExpression {
  id: string;
  korean: string;
  category: string;
  label: string;
}

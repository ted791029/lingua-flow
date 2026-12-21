export type {
  MachineTranslation,
  MachineTranslationRequest,
  MachineTranslator,
} from './application/port/MachineTranslator'
export type {
  AiExplainer,
  AiExplanationRequest,
} from './application/port/AiExplainer'
export type {
  DictionaryLookup,
  DictionaryLookupRequest,
} from './application/port/DictionaryLookup'
export type {
  AiState,
  ExplanationDisplay,
  LoadingArea,
  LookupState,
  TranslationState,
} from './application/port/ExplanationDisplay'
export type { PanelDisplay } from './application/port/PanelDisplay'
export type { PointerPosition } from './application/port/PointerPosition'
export type {
  AddUnavailableReason,
  SaveCompletion,
  SaveOperation,
  VocabularyActionDisplay,
} from './application/port/VocabularyActionDisplay'
export type {
  AddVocabularyRequest,
  StatusExample,
  VocabularyService,
} from './application/port/VocabularyService'
export {
  AiExplanation,
  DictionaryExplanation,
  type DictionaryResult,
  type DictionarySense,
  type ServiceOutcome,
} from './domain/explanation'
export type { ExplanationContext } from './domain/ExplanationContext'
export type { DisplaySentence } from './domain/DisplaySentence'
export { Language, Script } from './domain/Language'
export { Word } from './domain/Word'
export {
  Selection,
  type SelectionFields,
  type SelectionType,
} from './domain/selection'
export {
  ExplanationQuery,
  type ExplanationQueryPorts,
} from './application/ExplanationQuery'
export {
  ExplanationView,
  type CancelTimer,
  type ExplanationTimer,
  type ExplanationViewPorts,
  type NativeLanguageState,
  type PointerTarget,
} from './application/ExplanationView'
export { VocabularyCollector } from './application/VocabularyCollector'
export { matchKey } from './domain/matchKey'
export {
  EntryType,
  MasteryStatus,
  VocabularyCandidate,
  VocabularyEntry,
  otherStatus,
  type VocabularyCandidateFields,
  type VocabularyItem,
  type VocabularyStatus,
  type VocabularyType,
} from './domain/vocabulary'
export type { PeriodUnit } from './domain/PeriodUnit'
export { VocabularySize } from './domain/VocabularySize'
export { StatisticsPeriod, dateText } from './domain/StatisticsPeriod'
export {
  StudyTimeHistory,
  minutesOf,
  type StudyTimeEntry,
} from './domain/StudyTimeHistory'

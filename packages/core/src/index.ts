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
export type {
  LanguagePreference,
  LanguageSettings,
} from './application/port/LanguagePreference'
export type { PanelDisplay } from './application/port/PanelDisplay'
export type { ExplanationPanel } from './application/port/ExplanationPanel'
export type { PointerPosition } from './application/port/PointerPosition'
export type { ShadowingStatus } from './application/port/ShadowingStatus'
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
export { SpeakerChangeMark } from './domain/SpeakerChangeMark'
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
  type PointerTarget,
} from './application/ExplanationView'
export { Settings } from './application/Settings'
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
export {
  ShadowingHistory,
  type ShadowingEntry,
} from './domain/ShadowingHistory'
export type { InterfaceTextSource } from './application/port/InterfaceTextSource'
export { InterfaceTextKeeper } from './application/InterfaceTextKeeper'
export type {
  InterfaceTextCode,
  InterfaceTextValues,
  Phrase,
} from './domain/InterfaceText'
export {
  InterfaceTexts,
  isInterfaceTextsContent,
  type InterfaceTextsContent,
} from './domain/InterfaceTexts'
export { localDateTime } from './domain/localDateTime'
export {
  remainingCount,
  type ReviewCard,
  type ReviewEntry,
  type ReviewNext,
  type ReviewOutcome,
  type ReviewStatus,
} from './domain/review'
export { Voice, voiceDisplayName } from './domain/Voice'
export { VoiceChoice } from './domain/VoiceChoice'
export {
  Transcription,
  TranscriptionKind,
  TranscriptionLabel,
  TranscriptionReading,
  type TranscriptionData,
} from './domain/Transcription'
export { PronunciationResult } from './domain/PronunciationResult'
export type { SpeechSynthesizer } from './application/port/SpeechSynthesizer'
export { Pronunciation } from './application/Pronunciation'
export { ReviewSession } from './application/ReviewSession'

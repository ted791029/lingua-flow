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
  ExplanationView,
  LookupState,
  TranslationState,
} from './application/port/ExplanationView'
export type {
  DictionaryResult,
  DictionarySense,
  ServiceOutcome,
} from './domain/explanation'
export type { Selection, SelectionType } from './domain/selection'
export { lookUpExplanation } from './application/lookUpExplanation'
export type { LookUpExplanationPorts } from './application/lookUpExplanation'
export { requestAiExplanation } from './application/requestAiExplanation'
export { matchKey } from './domain/matchKey'
export { otherStatus } from './domain/vocabulary'
export type {
  VocabularyItem,
  VocabularyStatus,
  VocabularyType,
} from './domain/vocabulary'

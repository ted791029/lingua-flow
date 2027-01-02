import { TranscriptionKind, type Transcription } from 'core'
import { Text, useInterfaceTexts } from './interfaceTexts'

/** 標音：英文的每種念法加方括號，日文是平假名；有時態或詞性時在念法前標示（20261230-233556/FR-011）。 */
export function Sound({
  transcription,
}: {
  readonly transcription: Transcription
}) {
  const interfaceLanguage = useInterfaceTexts().interfaceLanguage().getTag()
  const english = transcription.getKind() === TranscriptionKind.KK
  return (
    <p className="lf-sound" lang={english ? 'en' : 'ja'}>
      {transcription.getReadings().map((reading, index) => {
        const label = reading.getLabel()
        return (
          <span className="lf-rd" key={index}>
            {label !== null && (
              <span
                className="lf-rd-label"
                data-testid="ext-panel-reading-label"
                lang={interfaceLanguage}
              >
                <Text code={`common.transcription.label.${label}`} />
              </span>
            )}
            <span data-testid="ext-panel-reading">
              {english ? `[${reading.getText()}]` : reading.getText()}
            </span>
          </span>
        )
      })}
    </p>
  )
}

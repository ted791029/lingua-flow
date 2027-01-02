import { TranscriptionKind, type Transcription } from 'core'
import { Text, useInterfaceTexts } from '../interfaceTexts'
import styles from './Sound.module.css'

/** 標音：英文的每種念法加方括號，日文是平假名；有時態或詞性時在念法前標示（20261230-233556/FR-011）。 */
export function Sound({
  transcription,
  testIdPrefix,
  className,
}: {
  readonly transcription: Transcription
  readonly testIdPrefix: 'web-review' | 'web-explain'
  readonly className: string | undefined
}) {
  const interfaceLanguage = useInterfaceTexts().interfaceLanguage().getTag()
  const english = transcription.getKind() === TranscriptionKind.KK
  return (
    <p
      className={`${styles.sound} ${className ?? ''}`}
      lang={english ? 'en' : 'ja'}
    >
      {transcription.getReadings().map((reading, index) => {
        const label = reading.getLabel()
        return (
          <span className={styles.reading} key={index}>
            {label !== null && (
              <span
                className={styles.label}
                data-testid={`${testIdPrefix}-reading-label`}
                lang={interfaceLanguage}
              >
                <Text code={`common.transcription.label.${label}`} />
              </span>
            )}
            <span data-testid={`${testIdPrefix}-reading`}>
              {english ? `[${reading.getText()}]` : reading.getText()}
            </span>
          </span>
        )
      })}
    </p>
  )
}

import type { BilingualSubtitle } from '../application/BilingualSubtitle'
import { usePluginView, type PluginUi } from './PluginUi'
import { SettingsButton } from './SettingsButton'
import { SwitchButton } from './SwitchButton'

/** 播放器控制列右側的開關與設定按鈕（20261218-234241/UI-01）。 */
export function ControlBar({
  session,
  ui,
}: {
  readonly session: BilingualSubtitle
  readonly ui: PluginUi
}) {
  const view = usePluginView(ui)
  return (
    <>
      <SwitchButton
        on={view.switchOn}
        onToggle={() => void session.toggleSwitch()}
      />
      {view.settingsButtonShown && (
        <SettingsButton
          open={view.settingsPanel !== null}
          onToggle={() => {
            if (view.settingsPanel === null) {
              ui.showSettingsPanel(session.isTranslationShown())
            } else {
              ui.closeSettingsPanel()
            }
          }}
        />
      )}
    </>
  )
}

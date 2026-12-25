import { useRef } from 'react'
import { useInterfaceLanguage } from './interfaceTexts'
import { usePluginView, type PluginUi } from './PluginUi'
import { SettingsButton } from './SettingsButton'
import { ShadowingSwitchButton } from './ShadowingSwitchButton'
import { SwitchButton } from './SwitchButton'
import { PRODUCT_NAME } from './texts'

/** 播放器控制列右側的插件開關、「跟讀」與設定按鈕（20261218-234241/UI-01、20261221-205519/UI-01）。 */
export function ControlBar({ ui }: { readonly ui: PluginUi }) {
  const view = usePluginView(ui)
  const ref = useRef<HTMLDivElement>(null)
  const language = useInterfaceLanguage(ref)
  return (
    <div
      ref={ref}
      lang={language}
      className="lf-group"
      data-testid="ext-plugin-group"
      role="group"
      aria-label={PRODUCT_NAME}
    >
      <SwitchButton
        on={view.switchOn}
        textsReady={view.textsReady}
        onToggle={() => void ui.toggleSwitch()}
      />
      <ShadowingSwitchButton
        view={view.shadowing}
        textsReady={view.textsReady}
        onToggle={() => ui.toggleShadowing()}
      />
      {view.settingsButtonShown && (
        <SettingsButton
          open={view.settingsPanel !== null}
          textsReady={view.textsReady}
          onToggle={() => ui.toggleSettingsPanel()}
        />
      )}
    </div>
  )
}

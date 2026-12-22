import { usePluginView, type PluginUi } from './PluginUi'
import { SettingsButton } from './SettingsButton'
import { ShadowingSwitchButton } from './ShadowingSwitchButton'
import { shadowingStrings } from './shadowingStrings'
import { SwitchButton } from './SwitchButton'

/** 播放器控制列右側的插件開關、「跟讀」與設定按鈕（20261218-234241/UI-01、20261221-205519/UI-01）。 */
export function ControlBar({ ui }: { readonly ui: PluginUi }) {
  const view = usePluginView(ui)
  return (
    <div
      className="lf-group"
      data-testid="ext-plugin-group"
      role="group"
      aria-label={shadowingStrings.groupName}
    >
      <SwitchButton
        on={view.switchOn}
        onToggle={() => void ui.toggleSwitch()}
      />
      <ShadowingSwitchButton
        view={view.shadowing}
        onToggle={() => ui.toggleShadowing()}
      />
      {view.settingsButtonShown && (
        <SettingsButton
          open={view.settingsPanel !== null}
          onToggle={() => ui.toggleSettingsPanel()}
        />
      )}
    </div>
  )
}

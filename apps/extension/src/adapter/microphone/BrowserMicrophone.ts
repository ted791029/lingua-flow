import type { Microphone } from '../../application/port/Microphone'

/** 瀏覽器的麥克風權限與裝置（R-01）。 */
export class BrowserMicrophone implements Microphone {
  async hasPermission(): Promise<boolean> {
    try {
      const status = await navigator.permissions.query({
        name: 'microphone' as PermissionName,
      })
      return status.state === 'granted'
    } catch {
      return false
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // 只用來取得權限，收音由辨識自己開始
      stream.getTracks().forEach((track) => track.stop())
      return true
    } catch {
      return false
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      return devices.some((device) => device.kind === 'audioinput')
    } catch {
      return false
    }
  }
}

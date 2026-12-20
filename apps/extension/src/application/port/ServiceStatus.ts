/** LinguaFlow 服務的狀態：是否連得上。 */
export interface ServiceStatus {
  isReachable(): Promise<boolean>
}

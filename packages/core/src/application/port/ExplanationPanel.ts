/** 解釋面板的開啟狀態與關閉；ExplanationView 實作。 */
export interface ExplanationPanel {
  isOpen(): boolean
  close(): void
}

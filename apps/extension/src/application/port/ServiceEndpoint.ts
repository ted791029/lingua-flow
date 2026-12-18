/** 服務網址的 port：插件呼叫 LinguaFlow 服務的位址，測試版指向測試控制的轉送器（R-17）。 */
export interface ServiceEndpoint {
  baseUrl(): string
}

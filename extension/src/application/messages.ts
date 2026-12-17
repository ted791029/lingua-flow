import type { VocabularyStatus } from 'core'

/** 解釋面板用來通知使用者結果的文字（供讀螢幕軟體讀出）：集中在這裡，不寫在流程中（NFR-013）。 */
export const panelMessages = {
  statusName: (status: VocabularyStatus): string =>
    status === 'memorizing' ? '記憶中' : '已熟練',
  added: (status: VocabularyStatus): string =>
    `已加入單字庫，狀態：${panelMessages.statusName(status)}`,
  switched: (status: VocabularyStatus): string =>
    `已切換為${panelMessages.statusName(status)}`,
} as const

/** 內容放不下的區塊可以用鍵盤聚焦後捲動，`name` 為它的名稱；放得下時為 null，不進 Tab 順序。 */
export function setScrollable(element: HTMLElement, name: string | null): void {
  if (name === null) {
    element.removeAttribute('tabindex')
    element.removeAttribute('role')
    element.removeAttribute('aria-label')
    return
  }
  element.tabIndex = 0
  element.setAttribute('role', 'group')
  element.setAttribute('aria-label', name)
}

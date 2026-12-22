/** 把焦點移回播放器，讓之後的按鍵照播放器原本的用途。 */
export function focusPlayer(): void {
  const player = document.querySelector<HTMLElement>('#movie_player')
  player?.focus({ preventScroll: true })
}

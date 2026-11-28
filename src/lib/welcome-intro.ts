export const openWelcomeIntroEvent = "funkin-archive:open-welcome-intro"

export function openWelcomeIntro() {
  window.dispatchEvent(new Event(openWelcomeIntroEvent))
}

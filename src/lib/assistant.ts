/**
 * Opens the global Bechedaw Assistant widget and optionally pre-fills a prompt.
 * The assistant listens for this event on window so any page can invite users
 * to ask for help without duplicating chat state.
 */
export const ASSISTANT_OPEN_EVENT = "bechedaw:assistant-open";

export function openBechedawAssistant(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ prompt?: string }>(ASSISTANT_OPEN_EVENT, {
      detail: { prompt },
    })
  );
}

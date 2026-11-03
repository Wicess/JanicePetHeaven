/**
 * Open/close state for the chat pop-up, as a module-level store.
 *
 * The things that open the chat — the launcher, a `?openchat=1` deep link, a
 * reply arriving — sit in different parts of the tree, and a provider in the
 * root layout would turn server chrome into client components. It also
 * absorbs a race: the widget is lazy-loaded after the page goes idle, so a
 * request to open it that lands first is held here and honoured on mount.
 * Client-only.
 */

type Listener = () => void;

let open = false;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of [...listeners]) listener();
}

export function subscribeChatUi(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getChatUiOpen = (): boolean => open;
/** The server never renders the panel open. */
export const getChatUiServerSnapshot = (): boolean => false;

export function openChat(): void {
  if (open) return;
  open = true;
  emit();
}

export function closeChat(): void {
  if (!open) return;
  open = false;
  emit();
}

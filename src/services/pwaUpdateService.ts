type UpdateSWFn = (reloadPage?: boolean) => Promise<void>;
type Listener = (available: boolean) => void;

let updateAvailable = false;
let pendingUpdateSW: UpdateSWFn | null = null;
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((listener) => {
    try {
      listener(updateAvailable);
    } catch {
      // Ignore individual subscriber errors
    }
  });
}

export function notifyPwaUpdateAvailable(updateSW: UpdateSWFn): void {
  pendingUpdateSW = updateSW;
  updateAvailable = true;
  emit();
}

export function isPwaUpdateAvailable(): boolean {
  return updateAvailable;
}

export function subscribePwaUpdate(listener: Listener): () => void {
  listeners.add(listener);
  listener(updateAvailable);
  return () => {
    listeners.delete(listener);
  };
}

export async function applyPwaUpdate(): Promise<void> {
  if (pendingUpdateSW) {
    try {
      await pendingUpdateSW(true);
      return;
    } catch {
      // Fallback to clean page reload if SW activation throws
    }
  }
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
}

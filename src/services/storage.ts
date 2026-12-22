/** Whether the browser has promised not to clear saved progress to free up space. */
export type Protection = 'protected' | 'unprotected' | 'unavailable';

export async function storageProtection(): Promise<Protection> {
  if (!navigator.storage?.persisted) return 'unavailable';
  return (await navigator.storage.persisted()) ? 'protected' : 'unprotected';
}

export async function requestProtection(): Promise<Protection> {
  if (!navigator.storage?.persist) return 'unavailable';
  return (await navigator.storage.persist()) ? 'protected' : 'unprotected';
}

/** Reads one JSON value; anything missing or damaged is `undefined`. */
export function readStored(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
}

export const writeStored = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

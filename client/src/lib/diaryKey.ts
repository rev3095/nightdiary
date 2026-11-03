const STORAGE_KEY = "moontum-personal-key-v1";
let memoryKey: string | undefined;

export function getDiaryKey(): string {
  if (memoryKey) return memoryKey;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && /^[a-f0-9]{64}$/.test(stored)) {
    memoryKey = stored;
    return stored;
  }
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const key = Array.from(bytes, value =>
    value.toString(16).padStart(2, "0")
  ).join("");
  localStorage.setItem(STORAGE_KEY, key);
  memoryKey = key;
  return key;
}

export function serializeFirestoreValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (typeof value !== "object") return value;

  if (typeof (value as { toDate?: unknown }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeFirestoreValue(item));
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      key,
      serializeFirestoreValue(item)
    ])
  );
}

export function serializeFirestoreDoc<T extends Record<string, unknown>>(doc: T): T {
  return serializeFirestoreValue(doc) as T;
}

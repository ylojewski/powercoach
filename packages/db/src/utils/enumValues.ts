// Drizzle requires a non-empty tuple. Keep plain string literals valid for inserts.
export function enumValues<Value extends string>(source: Record<string, `${Value}`>) {
  const [first, ...rest] = Object.values(source)
  if (first === undefined) throw new Error('Expected at least one enum value')
  return [first, ...rest] as const
}

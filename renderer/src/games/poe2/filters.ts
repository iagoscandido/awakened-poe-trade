/**
 * Compares a canonical pseudo rule ref against a PoE 2 stat ref,
 * tolerating the absence of a leading `+` in PoE 2 `stats.ndjson`.
 * @param ruleRef - Reference string declared in `PSEUDO_RULES`.
 * @param statRef - Reference string from loaded `stats.ndjson`.
 * @returns `true` if the refs match for PoE 1 or PoE 2.
 */
export function matchesStatRef (ruleRef: string, statRef: string): boolean {
  return ruleRef === statRef || ruleRef.replace(/^\+/, '') === statRef
}

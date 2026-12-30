let idCounter = 0;

/**
 * Generates a unique, SSR-safe DOM ID for accessible label/aria-describedby associations.
 */
export function nextUiId(prefix = 'ui'): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

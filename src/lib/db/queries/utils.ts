/** Returns the first array item, or undefined when the array is empty. */
export function firstOrUndefined<T>(items: T[]) {
  if (items.length === 0) {
    return;
  }
  return items[0];
}
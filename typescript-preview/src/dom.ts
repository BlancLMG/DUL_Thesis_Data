/** Small typed DOM lookups. `byId` throws when an element required by the page is missing. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error('Missing required element #' + id);
  return el as T;
}
/** Optional element lookup. */
export function maybeId<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}
/** Required descendant lookup. */
export function qs<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error('Missing required element ' + selector);
  return el;
}

// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
/** Small typed DOM lookups. `byId` throws when an element required by the page is missing. */
export function byId(id) {
    const el = document.getElementById(id);
    if (!el)
        throw new Error('Missing required element #' + id);
    return el;
}
/** Optional element lookup. */
export function maybeId(id) {
    return document.getElementById(id);
}
/** Required descendant lookup. */
export function qs(root, selector) {
    const el = root.querySelector(selector);
    if (!el)
        throw new Error('Missing required element ' + selector);
    return el;
}

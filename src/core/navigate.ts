/** Changes the address without a reload. `pushState` fires no event, so listeners are told by hand. */
export function navigate(path: string) {
  if (path !== window.location.pathname) window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

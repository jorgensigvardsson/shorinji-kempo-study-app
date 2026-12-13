// Which navigations the service worker leaves to the network instead of
// answering with the cached app shell. Kept apart from sw.ts, which only runs
// in a worker, so the rule can be tested.
//
// These are the backend paths: the same list nginx (infrastructure/dev-proxy)
// and the web host's .htaccess hand to the service proxy (NODE-PROXY.md). Once
// the backends share the app's origin, the browser navigates to two of them
// during Google and Microsoft login: /auth/login (sent off to the provider) and
// /auth/callback (sent back from it). Answered with index.html, neither reaches
// the server, and the login silently fails. The rest are never navigated to,
// but a navigation there must reach the server all the same.
export const backendNavigationDenylist: RegExp[] = [
  /^\/(auth|api|push)\//,
  /^\/\.well-known\//,
]

// The worker's whole rule for a navigation's path: true when the cached app
// shell may answer it. Mirrors the NavigationRoute options in sw.ts.
export const navigationAllowlist: RegExp[] = [/^(?!\/_).*/]

export function servesAppShell(pathname: string): boolean {
  return navigationAllowlist.some(re => re.test(pathname))
    && !backendNavigationDenylist.some(re => re.test(pathname))
}

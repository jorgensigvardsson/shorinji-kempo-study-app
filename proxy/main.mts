// Reads the backend origins and starts the proxy.
//
// On the web host the origins come from origins.json in the app root, which
// the deploy workflows write from the Bicep deployment's outputs, so a changed
// Azure hostname reaches the proxy with the deploy that changed it:
//
//   {"auth": "https://….azurecontainerapps.io", "persistence": "https://…"}
//
// Without that file, AUTH_ORIGIN and PERSISTENCE_ORIGIN are read from the
// environment, for running the proxy by hand.
//
// Under Passenger the port passed to listen() is ignored: Passenger hooks
// listen() and hands the app its own socket. PORT is only for running by hand
// and in the development stack, which also sets UPSTREAM_TIMEOUT_MS: its
// backends are compiled on demand, and a rebuild can outlast the default.

import { readFileSync } from 'node:fs';
import { createProxy } from './server.mts';

const ORIGINS_FILE = new URL('./origins.json', import.meta.url);

function parseOrigin(name: string, value: unknown): URL {
  if (typeof value !== 'string' || !value) throw new Error(`${name} is not set`);
  const url = new URL(value);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error(`${name} must be an http(s) origin`);
  if (url.pathname !== '/' || url.search || url.hash) throw new Error(`${name} must be an origin, without a path`);
  return url;
}

function readOrigins(): { auth: URL; persistence: URL; source: string } {
  let text: string;
  try {
    text = readFileSync(ORIGINS_FILE, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    return {
      auth: parseOrigin('AUTH_ORIGIN', process.env.AUTH_ORIGIN),
      persistence: parseOrigin('PERSISTENCE_ORIGIN', process.env.PERSISTENCE_ORIGIN),
      source: 'environment',
    };
  }
  const json = JSON.parse(text) as Record<string, unknown>;
  return {
    auth: parseOrigin('origins.json "auth"', json.auth),
    persistence: parseOrigin('origins.json "persistence"', json.persistence),
    source: 'origins.json',
  };
}

const origins = readOrigins();
console.error(`service proxy: auth → ${origins.auth.origin}, persistence → ${origins.persistence.origin} (from ${origins.source})`);

const timeoutMs = Number(process.env.UPSTREAM_TIMEOUT_MS) || undefined;

const server = createProxy({
  authOrigin: origins.auth,
  persistenceOrigin: origins.persistence,
  timeoutMs,
});

server.listen(Number(process.env.PORT) || 3000);

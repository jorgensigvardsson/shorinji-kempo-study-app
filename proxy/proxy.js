// Passenger's startup file (DirectAdmin → Setup Node.js App → Application
// startup file). Passenger loads it as CommonJS; the proxy itself is
// TypeScript, which Node (≥ 22.18 with type stripping) loads directly.
import('./main.mts').catch((err) => {
  console.error('service proxy failed to start:', err);
  process.exit(1);
});

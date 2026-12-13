import { describe, expect, it } from 'vitest'
import { servesAppShell } from './sw-navigation'

describe('servesAppShell', () => {
  it('answers the app\'s own routes with the cached shell', () => {
    for (const path of ['/', '/changelog', '/kamokuhyo/3-kyu', '/admin/requests', '/authors', '/apis', '/pushups', '/auth', '/api']) {
      expect(servesAppShell(path), path).toBe(true)
    }
  })

  it('leaves the login round trip to the network', () => {
    expect(servesAppShell('/auth/login')).toBe(false)
    expect(servesAppShell('/auth/callback')).toBe(false)
  })

  it('leaves every backend path to the network', () => {
    for (const path of ['/auth/me', '/api/v1/document', '/push/public-key', '/.well-known/jwks.json', '/.well-known/acme-challenge/x']) {
      expect(servesAppShell(path), path).toBe(false)
    }
  })

  it('keeps leaving paths starting with /_ alone, as before', () => {
    expect(servesAppShell('/__vite_ping')).toBe(false)
  })
})

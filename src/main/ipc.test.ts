import { describe, expect, it } from 'vitest'
import { isTrustedUrl } from './ipc'

describe('isTrustedUrl', () => {
  it('trusts the bundled app pages', () => {
    expect(isTrustedUrl('app://renderer/index.html?theme=ember&view=top-bar', undefined)).toBe(true)
  })

  it('trusts the dev server only when it is running', () => {
    expect(isTrustedUrl('http://localhost:5173/?theme=ember', 'http://localhost:5173')).toBe(true)
    expect(isTrustedUrl('http://localhost:5173/?theme=ember', undefined)).toBe(false)
  })

  it('rejects other pages', () => {
    for (const url of ['app://evil/index.html', 'https://renderer/index.html', 'https://www.pathofexile.com/trade2', 'file:///C:/index.html', 'not a url']) {
      expect(isTrustedUrl(url, 'http://localhost:5173')).toBe(false)
    }
  })
})

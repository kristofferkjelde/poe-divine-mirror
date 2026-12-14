import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { apiChannel, type ApiScope } from '../shared/ipc'
import { APP_ORIGIN } from './appScheme'

type Unknowns<T extends unknown[]> = { [K in keyof T]: unknown }

export type Handlers<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => Promise<infer R> ? (...args: Unknowns<A>) => R | Promise<R> : never
}

const TRUSTED_ORIGINS = new Set([APP_ORIGIN, process.env.ELECTRON_RENDERER_URL && new URL(process.env.ELECTRON_RENDERER_URL).origin])

export function isTrustedSender(event: Pick<IpcMainInvokeEvent, 'senderFrame'>): boolean {
  const frame = event.senderFrame
  if (!frame || frame.parent) return false
  try {
    return TRUSTED_ORIGINS.has(new URL(frame.url).origin)
  } catch {
    return false
  }
}

export function registerHandlers<T>(target: Pick<IpcMain, 'handle'>, scope: ApiScope, handlers: Handlers<T>): void {
  for (const [method, handler] of Object.entries(handlers) as Array<[string, (...args: unknown[]) => unknown]>) {
    target.handle(apiChannel(scope, method), (event, ...args: unknown[]) => {
      if (!isTrustedSender(event)) throw new Error('Untrusted sender')
      return handler(...args)
    })
  }
}

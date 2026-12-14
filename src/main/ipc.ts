import type { IpcMain, IpcMainInvokeEvent } from 'electron'
import { apiChannel, type ApiScope } from '../shared/ipc'
import { APP_HOST, APP_SCHEME } from './appScheme'

type Unknowns<T extends unknown[]> = { [K in keyof T]: unknown }

export type Handlers<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => Promise<infer R> ? (...args: Unknowns<A>) => R | Promise<R> : never
}

export function isTrustedUrl(url: string, devServer = process.env.ELECTRON_RENDERER_URL): boolean {
  try {
    const { protocol, host, origin } = new URL(url)
    if (protocol === `${APP_SCHEME}:` && host === APP_HOST) return true
    return !!devServer && origin === new URL(devServer).origin
  } catch {
    return false
  }
}

export function isTrustedSender(event: Pick<IpcMainInvokeEvent, 'senderFrame'>): boolean {
  const frame = event.senderFrame
  return !!frame && !frame.parent && isTrustedUrl(frame.url)
}

export function registerHandlers<T>(target: Pick<IpcMain, 'handle'>, scope: ApiScope, handlers: Handlers<T>): void {
  for (const [method, handler] of Object.entries(handlers) as Array<[string, (...args: unknown[]) => unknown]>) {
    target.handle(apiChannel(scope, method), (event, ...args: unknown[]) => {
      if (!isTrustedSender(event)) throw new Error('Untrusted sender')
      return handler(...args)
    })
  }
}

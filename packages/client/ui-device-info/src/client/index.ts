/** On-demand browser information, independent of connection and authentication services. */
import type { Context } from '@musenli/arbor-cordis'
import { getClientInfo } from '../browser.ts'
import type { DeviceInfoService } from '../types.ts'

declare module '@musenli/arbor-cordis' {
  interface Context {
    /** Browser information for the current page. */
    deviceInfo: DeviceInfoService
  }
}

/**
 * Expose synchronous device information for the lifetime of this plugin.
 * @param ctx - browser context receiving the information service.
 */
export function apply(ctx: Context): void {
  ctx.provide('deviceInfo', { getClientInfo } satisfies DeviceInfoService)
}

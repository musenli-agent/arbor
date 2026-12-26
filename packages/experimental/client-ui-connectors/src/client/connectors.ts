/** The official connectors the Connectors tab offers, in display order. */

/** Dictionary prefix of one connector's title and description: its package name without the scope prefix. */
export type ConnectorId = 'feishu' | 'wecom' | 'dingtalk' | 'tencent-meeting' | 'notion' | 'tencent-docs' | 'linear'

/** One official connector bundle. */
export interface Connector {
  /** Dictionary prefix of its title and description. */
  readonly id: ConnectorId
  /** npm package name of its bundle, released with Arbor at the same version. */
  readonly packageName: string
}

/** Every official connector, in display order. */
export const CONNECTORS: readonly Connector[] = [
  { id: 'feishu', packageName: '@musenli/arbor-feishu' },
  { id: 'wecom', packageName: '@musenli/arbor-wecom' },
  { id: 'dingtalk', packageName: '@musenli/arbor-dingtalk' },
  { id: 'tencent-meeting', packageName: '@musenli/arbor-tencent-meeting' },
  { id: 'notion', packageName: '@musenli/arbor-notion' },
  { id: 'tencent-docs', packageName: '@musenli/arbor-tencent-docs' },
  { id: 'linear', packageName: '@musenli/arbor-linear' },
]

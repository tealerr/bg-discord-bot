export interface CustomerConfig {
  /** Stable identifier used to build a Discord-safe channel name. */
  slug: string;
  /** Display name used in channel details and documentation. */
  name: string;
  isActive: boolean;
}

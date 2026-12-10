import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { webUser } from '../utils'

export const defaultCarrierPolicy = true

/** https://github.com/MarkSierra/BitcoinMonetaryView/blob/main/docs/settings.md */
const shape = z.looseObject({
  speed_profile: z.enum(['eco', 'balanced', 'full']).catch('eco'),
  scan_window: z
    .string()
    .regex(/^$|^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/)
    .catch(''),
  timezone: z.string().min(1).catch('UTC'),
  // Null leaves scan rules unknown rather than authorizing a rescan.
  carrier_policy: z.boolean().nullable().catch(null),
  // Older versions read the web username from this file.
  auth_user: z.string().trim().min(1).catch(webUser),
  auth_password: z.string().trim().catch(''),
})

export type Settings = z.infer<typeof shape>

export const settingsFile = 'settings.json'

export const settingsJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: `/${settingsFile}` },
  shape,
)

/** Malformed settings count as an unset password without ending the watch. */
export const webPasswordSet = FileHelper.string(settingsJson.path).read(
  (raw) => {
    try {
      return !!settingsJson.validate(settingsJson.readData(raw)).auth_password
    } catch {
      return false
    }
  },
)

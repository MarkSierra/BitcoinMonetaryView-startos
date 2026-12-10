import { defaultCarrierPolicy, settingsJson } from '../fileModels/settings.json'
import { sdk } from '../sdk'

export const seedFiles = sdk.setupOnInit(async (effects, kind) => {
  await settingsJson.merge(
    effects,
    kind === 'install' ? { carrier_policy: defaultCarrierPolicy } : {},
  )
})

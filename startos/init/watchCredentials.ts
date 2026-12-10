import { setWebPassword } from '../actions/setWebPassword'
import { webPasswordSet } from '../fileModels/settings.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const watchCredentials = sdk.setupOnInit(async (effects) => {
  if (!(await webPasswordSet.const(effects))) {
    await sdk.action.createOwnTask(effects, setWebPassword, 'critical', {
      reason: i18n('Set a password for the web interface'),
    })
  }
})

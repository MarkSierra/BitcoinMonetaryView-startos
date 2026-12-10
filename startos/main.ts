import { T } from '@start9labs/start-sdk'
import { settingsFile } from './fileModels/settings.json'
import { i18n } from './i18n'
import { I18nKey } from './i18n/dictionaries/default'
import { sdk } from './sdk'
import {
  bitcoindRpcAddress,
  btcMountpoint,
  btcVolumeId,
  cookiePath,
  dataDir,
  uiPort,
  webUser,
} from './utils'

/** Probes /api/status without a proxy. */
const STATUS_SCRIPT = [
  'import base64, http.client, json, sys',
  `password = json.load(open("${dataDir}/${settingsFile}")).get("auth_password", "").strip()`,
  'h = {}',
  'if password:',
  '    a = base64.b64encode(f"{sys.argv[1]}:{password}".encode())',
  '    h["Authorization"] = "Basic " + a.decode()',
  `c = http.client.HTTPConnection("127.0.0.1", ${uiPort}, timeout=5)`,
  'c.request("GET", "/api/status", headers=h)',
  'r = c.getresponse()',
  'b = r.read()',
  'd = json.loads(b)',
  'print(json.dumps({"phase": d.get("phase"), "label": d.get("phase_label"),',
  '                  "progress": d.get("progress"), "detail": d.get("detail"),',
  '                  "by_data": bool(d.get("total_bytes_estimate"))}))',
].join('\n')

/** Scan phases of /api/status, named in the package's languages. */
const PHASES: Record<string, I18nKey> = {
  starting: 'Starting up',
  connecting: 'Connecting',
  waiting_node: 'Waiting for Bitcoin',
  loading_filter: 'Loading spent-output filter',
  quick: 'Quick pass',
  sample: 'Sampling the chain',
  full: 'Full history scan',
  paused: 'Paused',
  window: 'Waiting for scan window',
  utxo_info: 'Reading UTXO set size',
}

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Monetary View'))

  // Null while bitcoind publishes no RPC binding; .const() restarts main when it appears.
  const rpc = await bitcoindRpcAddress(effects)
  // An older Bitcoin lacks the public volume, and mounting a missing volume fails the start.
  const hasRpcVolume = await sdk
    .getServiceManifest(effects, 'bitcoind', (m) =>
      m?.volumes.includes(btcVolumeId),
    )
    .const()
  if (!rpc || hasRpcVolume === false) {
    return sdk.Daemons.of(effects).addHealthCheck('bitcoind-rpc', {
      ready: {
        display: i18n('Bitcoin connection'),
        gracePeriod: 0,
        trigger: sdk.trigger.onceTrigger,
        fn: async () =>
          hasRpcVolume === false
            ? {
                result: 'failure',
                message: i18n(
                  'Update Bitcoin so Monetary View can connect to it',
                ),
              }
            : {
                result: 'loading',
                message: i18n(
                  'Waiting for Bitcoin to publish its RPC interface',
                ),
              },
      },
      requires: [],
    })
  }

  const sub = sdk.SubContainer.of(
    effects,
    { imageId: 'bitcoinmonetaryview' },
    sdk.Mounts.of()
      .mountVolume({
        volume: sdk.volumes.main,
        subpath: null,
        mountpoint: dataDir,
        readonly: false,
      })
      // Read-only directory mount: bitcoind replaces .cookie on every restart, and the app
      // re-reads it on HTTP 401.
      .mountDependency<T.SDKManifest>({
        dependencyId: 'bitcoind',
        volumeId: btcVolumeId,
        subpath: null,
        mountpoint: btcMountpoint,
        readonly: true,
      }),
    'bitcoinmonetaryview',
  )

  return sdk.Daemons.of(effects)
    .addDaemon('primary', {
      subcontainer: sub,
      exec: {
        command: [
          'python3',
          '-m',
          'bitcoinmonetaryview',
          '--data-dir',
          dataDir,
        ],
        // root inside the isolated subcontainer, like the official Mempool and Electrs
        // packages: bitcoind's RPC cookie is readable by root only.
        user: 'root',
        env: {
          PYTHONPATH: '/app',
          PYTHONUNBUFFERED: '1',
          // Pinned by the platform (environment beats settings.json in the app):
          BMV_MANAGED_BY: 'startos',
          BMV_BIND: '0.0.0.0',
          BMV_PORT: String(uiPort),
          // An unset password locks the dashboard.
          BMV_AUTH_USER: webUser,
          BMV_RPC_URL: `http://${rpc.address}`,
          BMV_RPC_COOKIE_FILE: cookiePath,
          BMV_USE_REST: rpc.rest ? 'true' : 'false',
        },
      },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: [],
    })
    .addHealthCheck('scan-progress', {
      ready: {
        display: i18n('Scan Progress'),
        // The status call is cheap, but there is no need to ask often.
        trigger: sdk.trigger.cooldownTrigger(30_000),
        fn: async () => {
          const res = await sub.exec(['python3', '-c', STATUS_SCRIPT, webUser])
          if (res.exitCode !== 0) {
            return { result: 'loading', message: i18n('Starting up') }
          }
          let st: {
            phase?: string
            label?: string
            progress?: number
            detail?: string
            by_data?: boolean
          }
          try {
            st = JSON.parse(String(res.stdout))
          } catch {
            return { result: 'loading', message: i18n('Starting up') }
          }
          const label = st.label ?? st.phase ?? ''
          if (st.phase === 'live') {
            return {
              result: 'success',
              message: i18n('Up to date — following new blocks'),
            }
          }
          if (st.phase === 'error') {
            return { result: 'failure', message: st.detail ?? label }
          }
          // the scan phase in StartOS's language (the app's own label is English)
          const name =
            st.phase && PHASES[st.phase] ? i18n(PHASES[st.phase]) : label
          if (typeof st.progress !== 'number') {
            return { result: 'loading', message: name }
          }
          // the full scan measures progress by data volume, as the dashboard says
          if (st.phase === 'full' && st.by_data) {
            return {
              result: 'loading',
              message: i18n('${phase}: ${progress} % of data', {
                phase: name,
                progress: Math.round(st.progress * 100) / 100,
              }),
            }
          }
          return {
            result: 'loading',
            message: i18n('${phase}: ${progress} %', {
              phase: name,
              progress: Math.round(st.progress * 10) / 10,
            }),
          }
        },
      },
      requires: ['primary'],
    })
})

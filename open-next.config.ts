import { defineCloudflareConfig } from '@opennextjs/cloudflare'

const config = defineCloudflareConfig({})

// The incremental cache is the dummy implementation (HTML is served via
// the Cloudflare edge cache + deploy purge), so generating 3800+ cache
// asset files at build time is pure waste. Skip it.
export default {
  ...config,
  dangerous: {
    ...config.dangerous,
    disableIncrementalCache: true,
  },
}

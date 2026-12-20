import { setHyperdriveConnectionString } from '~/server/utils/database'

// On Cloudflare, bindings (like HYPERDRIVE) arrive on each request's context.
// The connection string is the same for every request, so hand it to the
// database module. On Node (nuxt dev, Render) there is no cloudflare context,
// so this does nothing and database.ts keeps using its pg Pool.
export default defineEventHandler((event) => {
  const connectionString = event.context.cloudflare?.env?.HYPERDRIVE?.connectionString
  if (connectionString) {
    setHyperdriveConnectionString(connectionString)
  }
})

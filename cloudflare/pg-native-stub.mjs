// Empty stand-in for the optional 'pg-native' package, used only in Cloudflare
// builds (see nuxt.config.ts). pg only touches it if `pg.native` is accessed,
// which this app never does.
export default {}

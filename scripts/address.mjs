// Where the app lives, read from the one place that holds it: wrangler.jsonc.
import { readFileSync } from 'node:fs'
const text = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'), get = (k) => new RegExp(`"${k}": "([^"]*)"`).exec(text)[1]
export const live = get('APP_ORIGIN'), old = get('OLD_ORIGIN'), sendsOn = get('OLD_SENDS_ON')
const branch = process.env.WORKERS_CI_BRANCH, host = (o) => new URL(o).host
export const preview = branch ? branch !== 'main' : process.env.PREVIEW === 'yes'
/** Previews stay at the address Cloudflare gives them, beside the second one. Every one of them ends in this. */
export const beside = host(old).split('.').slice(1).join('.')
export const home = branch && preview ? `https://${branch.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}-${host(old)}` : live

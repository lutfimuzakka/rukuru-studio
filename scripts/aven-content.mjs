// Creates (or refreshes) the AVEN case study with its story and images from Figma.
// Run from the project root:  npx sanity exec scripts/aven-content.mjs --with-user-token
import fs from 'node:fs'
import path from 'node:path'
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2024-10-01' })
const DIR = 'sanity/seed/media/aven'
const ID = 'project-aven'

const cache = {}
async function img(file, alt) {
  if (!cache[file]) {
    process.stdout.write(`  upload ${file}\n`)
    const asset = await client.assets.upload('image', fs.createReadStream(path.join(DIR, file)), { filename: file })
    cache[file] = asset._id
  }
  return { _type: 'media', alt, image: { _type: 'image', asset: { _type: 'reference', _ref: cache[file] } } }
}
let k = 0
const key = () => `a${++k}`
const full = async (file, alt) => ({ _key: key(), _type: 'fullMedia', media: await img(file, alt) })
const two = async (a, b) => ({ _key: key(), _type: 'twoUp', left: await img(...a), right: await img(...b) })
const grid = async (...items) => ({ _key: key(), _type: 'grid', items: await Promise.all(items.map(async (i) => ({ ...(await img(...i)), _key: key() }))) })
const text = (heading, body) => ({ _key: key(), _type: 'textBlock', heading, body })
const quote = (t) => ({ _key: key(), _type: 'quote', text: t })

const sections = [
  await full('aven-213-133.jpg', 'About AVEN: a new perspective on electric mobility'),
  quote('Every journey begins with a new perspective.'),
  await full('aven-213-138.jpg', 'The problem and the design challenge'),
  await full('aven-213-147.jpg', 'Positioning: intelligent engineering, refined performance, progressive design'),
  text('A spark in motion', 'The AVEN symbol sets a four-pointed star inside a sweeping arc: a spark of energy held by movement. Paired with a wide, quiet lowercase wordmark, it reads as precise and calm, never loud — premium through restraint rather than chrome.'),
  await grid(['aven-143-4199.jpg', 'AVEN symbol on silver'], ['aven-143-4228.jpg', 'AVEN symbol on slate'], ['aven-143-4248.jpg', 'AVEN symbol on white']),
  await two(['aven-143-3447.jpg', 'AVEN One: a new era of movement'], ['aven-143-3786.jpg', 'AVEN signage on a building facade']),
  text('Designed around the driver', 'The identity carries through into the product itself: a companion app for charging and access, a calm instrument cluster, and physical details like the key, all built from the same restrained palette of silver, slate and white.'),
  await full('aven-143-3457.jpg', 'AVEN companion app screens'),
  await full('aven-143-4274.jpg', 'AVEN instrument cluster'),
  await two(['aven-143-3748.jpg', 'AVEN One front detail'], ['aven-143-3750.jpg', 'AVEN car key']),
  text('Every journey begins with a new perspective', 'The launch campaign keeps the same quiet confidence: generous white space, one line of copy and the car seen from an unexpected angle — on billboards, in stations, at the charger and on stage.'),
  await full('aven-143-3435.jpg', 'Campaign: every journey begins with a new perspective'),
  await full('aven-143-3407.jpg', 'AVEN billboard on a building'),
  await two(['aven-143-3429.jpg', 'AVEN poster in a station'], ['aven-143-4079.jpg', 'AVEN wall charger']),
  await full('aven-143-3791.jpg', 'AVEN One launch on stage'),
]

const existing = await client.getDocument(ID)
const { _rev, _createdAt, _updatedAt, ...kept } = existing ?? {}

await client.createOrReplace({
  ...kept,
  _id: ID,
  _type: 'project',
  title: 'AVEN Electric Mobility',
  slug: { _type: 'slug', current: 'aven' },
  client: 'AVEN',
  year: existing?.year ?? 2026,
  services: existing?.services ?? ['Strategy', 'Identity', 'Content'],
  industry: existing?.industry ?? 'Automotive',
  summary: 'A premium electric automotive brand where intelligent engineering, refined performance and progressive design meet.',
  accent: '#2F3B46',
  featured: existing?.featured ?? true,
  order: existing?.order ?? 6,
  isPlaceholder: false,
  heroMedia: await img('aven-143-3768.jpg', 'AVEN One under the AVEN wordmark'),
  // Keeps a thumbnail chosen later in Studio; otherwise uses the AVEN One cover.
  cardMedia: existing?.cardMedia?.image ? existing.cardMedia : await img('aven-143-3447.jpg', 'AVEN One: a new era of movement'),
  challenge: 'Creating a distinctive electric automotive brand requires more than adopting futuristic visual elements or conventional performance cues. The question was how to bring intelligent engineering, refined performance and progressive design together into one cohesive brand experience.',
  approach: 'As electric mobility reshapes transportation, the opportunity lies beyond electrification: in a more meaningful relationship between technology, performance and design. AVEN was conceived as a premium electric brand built on three pillars — intelligent engineering (technology with purpose), refined performance (power, comfort and precision) and progressive design (timeless aesthetics with a forward-thinking approach).',
  solution: 'A restrained identity of silver, slate and white, a symbol that captures energy in motion, and a voice that speaks in short, confident lines — applied across the car, the app, the instrument cluster, charging hardware and the launch campaign.',
  results: 'A new perspective on electric mobility: a brand that feels premium through calm and precision rather than spectacle.',
  sections,
})

console.log(`Done: AVEN ${existing ? 'updated' : 'created'} (${Object.keys(cache).length} images).`)

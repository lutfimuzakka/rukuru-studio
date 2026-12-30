// Creates (or refreshes) the EVA case study with its story and images from Figma.
// Run from the project root:  npx sanity exec scripts/eva-content.mjs --with-user-token
import fs from 'node:fs'
import path from 'node:path'
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2024-10-01' })
const DIR = 'sanity/seed/media/eva'
const ID = 'project-eva'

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
const key = () => `e${++k}`
const full = async (file, alt) => ({ _key: key(), _type: 'fullMedia', media: await img(file, alt) })
const two = async (a, b) => ({ _key: key(), _type: 'twoUp', left: await img(...a), right: await img(...b) })
const grid = async (...items) => ({ _key: key(), _type: 'grid', items: await Promise.all(items.map(async (i) => ({ ...(await img(...i)), _key: key() }))) })
const text = (heading, body) => ({ _key: key(), _type: 'textBlock', heading, body })
const quote = (t) => ({ _key: key(), _type: 'quote', text: t })

const sections = [
  await full('eva-200-1456.jpg', 'Overview: today’s digital money is increasingly fragmented'),
  quote('Your money shouldn’t live in five places.'),
  await full('eva-200-1477.jpg', 'Problem and goal: a unified wallet and card experience for modern money'),
  text('One mark, everything connected', 'The Eva symbol stacks separate lines inside a single circle: different sources of money, held together in one place. It is simple enough to work as an app icon and on a card, and warm enough to feel personal rather than corporate.'),
  await full('eva-144-5400.jpg', 'Eva logo structure and primary symbol'),
  await two(['eva-144-5371.jpg', 'Eva app icon on a home screen'], ['eva-144-5333.jpg', 'Eva payment cards']),
  text('Money, in one place', 'Wallets, connected accounts and payment cards live side by side in the app, each one a card in the same stack. A bright gradient of orange, violet and blue gives every balance the same calm, optimistic feel, whichever source it comes from.'),
  await full('eva-144-4967.jpg', 'Eva app in hand: a digital wallet, connected accounts and a payment card in one experience'),
  await two(['eva-144-5346.jpg', 'Two friends using Eva to request, pay and send money'], ['eva-144-5348.jpg', 'Eva wallet screen with stacked cards']),
  await grid(['eva-144-5571.jpg', 'Poster: multiple financial sources come together'], ['eva-144-5648.jpg', 'Eva gradient brand cover'], ['eva-144-5673.jpg', 'Poster: your money shouldn’t live in five places']),
  text('Out in the world', 'From billboards to the bag on your shoulder, the campaign repeats one simple promise — one wallet, everything connected — in the same orange and gradient people see every time they open the app.'),
  await full('eva-144-5060.jpg', 'Eva street billboards: one wallet, everything connected'),
  await two(['eva-144-4956.jpg', 'Eva street poster with payment cards'], ['eva-144-4960.jpg', 'Eva staff ID card']),
  await full('eva-144-5694.jpg', 'Eva billboard: money connected'),
  await grid(['eva-144-5004.jpg', 'Eva card in its sleeve'], ['eva-144-5014.jpg', 'Eva cap'], ['eva-144-5050.jpg', 'Eva wallet on a phone']),
]

const existing = await client.getDocument(ID)
const { _rev, _createdAt, _updatedAt, ...kept } = existing ?? {}

await client.createOrReplace({
  ...kept,
  _id: ID,
  _type: 'project',
  title: 'Eva Digital Wallet',
  slug: { _type: 'slug', current: 'eva' },
  client: 'Eva',
  year: existing?.year ?? 2026,
  services: existing?.services ?? ['Identity', 'Content'],
  industry: existing?.industry ?? 'Fintech',
  summary: 'A digital wallet that brings cards, accounts and payment methods together in one seamless ecosystem.',
  accent: '#FA4E20',
  featured: existing?.featured ?? true,
  order: existing?.order ?? 5,
  isPlaceholder: false,
  heroMedia: await img('eva-143-4373.jpg', 'Eva logo on its orange, violet and blue gradient'),
  // Keeps a thumbnail chosen later in Studio; otherwise uses the gradient cover.
  cardMedia: existing?.cardMedia?.image ? existing.cardMedia : await img('eva-card.jpg', 'Eva cover'),
  challenge: 'People use different wallets, cards, accounts and digital financial platforms for different purposes. Managing balances across all of them makes everyday spending feel unnecessarily complicated.',
  approach: 'Eva aims to simplify the way people manage and move money by connecting wallets, accounts and payment methods within one ecosystem. The brand had to carry that idea in a single glance: many sources, one place.',
  solution: 'Eva combines a digital wallet, connected accounts and a payment card into a single experience: a clean, intuitive product that makes managing and moving money feel effortless, with an identity built from one connected symbol and a vivid gradient.',
  results: 'A unified wallet and card experience for modern money, with an identity that runs from the app icon to the street.',
  sections,
})

console.log(`Done: Eva ${existing ? 'updated' : 'created'} (${Object.keys(cache).length} images).`)

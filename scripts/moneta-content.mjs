// Fills the Moneta case study with the real story and images from Figma.
// Leaves cardMedia (the thumbnail on Home and Work) untouched.
// Run from the project root:  npx sanity exec scripts/moneta-content.mjs --with-user-token
import fs from 'node:fs'
import path from 'node:path'
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2024-10-01' })
const DIR = 'sanity/seed/media/moneta'
const ID = 'project-moneta'

const cache = {}
async function img(file, alt) {
  if (!cache[file]) {
    process.stdout.write(`  upload ${file}\n`)
    const asset = await client.assets.upload('image', fs.createReadStream(path.join(DIR, file)), { filename: file })
    cache[file] = asset._id
  }
  return { _type: 'media', alt, image: { _type: 'image', asset: { _type: 'reference', _ref: cache[file] } } }
}
// Animations (converted from Figma GIFs to light MP4s) are stored as Sanity files;
// a first-frame poster gives the frame its size and loading colour.
async function vid(file, alt) {
  if (!cache[file]) {
    process.stdout.write(`  upload ${file}\n`)
    const asset = await client.assets.upload('file', fs.createReadStream(path.join(DIR, file)), { filename: file, contentType: 'video/mp4' })
    cache[file] = asset.url
  }
  const poster = await img(file.replace('.mp4', '-poster.jpg'), alt)
  return { ...poster, videoUrl: cache[file] }
}
const fullVid = async (file, alt) => ({ _key: key(), _type: 'fullMedia', media: await vid(file, alt) })
let k = 0
const key = () => `m${++k}`
const full = async (file, alt) => ({ _key: key(), _type: 'fullMedia', media: await img(file, alt) })
const two = async (a, b) => ({ _key: key(), _type: 'twoUp', left: await img(...a), right: await img(...b) })
const grid = async (...items) => ({ _key: key(), _type: 'grid', items: await Promise.all(items.map(async (i) => ({ ...(await img(...i)), _key: key() }))) })
const text = (heading, body) => ({ _key: key(), _type: 'textBlock', heading, body })
const quote = (t) => ({ _key: key(), _type: 'quote', text: t })

const existing = await client.getDocument(ID)
if (!existing) throw new Error(`${ID} not found in the dataset`)

const sections = [
  await full('moneta-02-overview.jpg', 'Moneta overview: vision and platform'),
  quote("Business banking hasn't kept up with modern companies."),
  await full('moneta-03-challenge.jpg', 'The challenge: business banking that has not kept up'),
  await full('moneta-04-solution.jpg', 'The solution: unified banking, built to scale, complete visibility'),
  text('Trust, made simple', 'Moneta’s narrative is short: a connected financial platform built to simplify how modern businesses manage money. Five principles hold it up — trust first, simplify complexity, designed for growth, clarity by design, built to scale — and every touchpoint has to feel secure, modern, premium, reliable and efficient.'),
  await full('moneta-05-naming.jpg', 'Brand narrative, principles and attributes'),
  text('A mark that moves', 'The Moneta symbol is drawn from the same lines that run through the whole identity: capital in motion, held inside one steady form. Paired with a clean lowercase wordmark, it works as confidently on a card in your hand as on a billboard.'),
  await two(['moneta-06a-logo.jpg', 'Moneta logo on black'], ['moneta-06b-logo.jpg', 'Moneta logo on a light gradient']),
  await full('moneta-08-logo-construction.jpg', 'Logo construction and clear space'),
  await full('moneta-07-logo-on-image.jpg', 'Moneta corporate card in hand'),
  await full('moneta-08b-logo-on-image.jpg', 'Moneta app on a phone with the brand gradient'),
  await full('moneta-09-logo-grid.jpg', 'Logo grid and app icon'),
  text('Colour and type', 'Three blues — Capital, Trust and Ledger — carry the stability a bank needs. Three soft limes — Growth, Liquidity and Balance Ivory — bring the optimism of a company on the way up. Space Grotesk ties it together: technical enough for numbers, warm enough for people.'),
  await full('moneta-10-color.jpg', 'Colour palette: Capital Blue, Trust Blue, Ledger Blue, Growth Lime, Liquidity Lime, Balance Ivory'),
  await full('moneta-11-typography.jpg', 'Typography: Space Grotesk'),
  text('Flow Lines', 'Inspired by the continuous movement of financial transactions, Flow Lines represent the seamless exchange of capital, payments and information across a connected business ecosystem. The dynamic line structure conveys speed, efficiency and uninterrupted financial flow.'),
  await full('moneta-12-pattern.jpg', 'Flow Lines graphic pattern'),
  text('From screen to street', 'The system scales from the product itself — web platform, mobile app, cards — to the moments that sell it: a pitch deck for investors, social posts, business cards and out-of-home campaigns.'),
  await grid(['moneta-13a-web.jpg', 'Moneta website on a laptop'], ['moneta-13b-web.jpg', 'Moneta website on a laptop'], ['moneta-13c-web.jpg', 'Moneta website on a laptop']),
  await grid(['moneta-14a-mobile.jpg', 'Moneta mobile app'], ['moneta-14b-mobile.jpg', 'Moneta mobile app in hand'], ['moneta-14c-mobile.jpg', 'Moneta mobile app in hand']),
  await full('moneta-16-pitch-deck.jpg', 'Moneta pitch deck'),
  await full('moneta-17-brand-application.jpg', 'Brand application: social profile and premium cards'),
  await full('moneta-18-business-card.jpg', 'Moneta business cards'),
  text('Built for the feed', 'On social, the system moves: Flow Lines, the card and the product screens become posts and stories that speak to founders where they already spend their time.'),
  await fullVid('moneta-v19-instagram-feed.mp4', 'Moneta Instagram feed: posts scrolling around a phone'),
  await fullVid('moneta-v20-instagram-stories.mp4', 'Moneta Instagram stories'),
  await fullVid('moneta-v21-social-wall.mp4', 'Wall of Moneta social posts in motion'),
  await full('moneta-20-app-store.jpg', 'Moneta app store profile'),
  await full('moneta-21-logo-mockup.jpg', 'Moneta symbol in glass'),
  await two(['moneta-22-poster.jpg', 'Moneta poster and tagline'], ['moneta-23-banner.jpg', 'Moneta conference banner']),
  text('Project team', 'Creative direction: Afifudin Zuhri. A Rukuru Studio concept.'),
]

await client
  .patch(ID)
  .set({
    summary: 'A business banking platform for modern companies, bringing payments, cards and cash flow into one connected system.',
    accent: '#879BF8',
    heroMedia: await vid('moneta-v01-billboards.mp4', 'Moneta billboards in a station: Business Banking, Built Around Modern Companies'),
    challenge: 'Modern businesses have outgrown traditional banking. Disconnected financial tools, manual workflows and limited visibility make it harder for teams to manage money efficiently and scale with confidence.',
    approach: 'Built for the next generation of businesses, Moneta reimagines business banking as one connected platform. Our vision: simplify the complexity so businesses can grow without friction. We shaped the brand around that idea — trust first, clarity by design, built to scale.',
    solution: 'Unified banking: payments, corporate cards and business accounts in one platform. Built to scale: secure infrastructure that grows with startups and scale-ups. Complete visibility: real-time insight into cash flow, expenses and performance. The identity carries the same promise across product, marketing and the street.',
    results: 'A financial identity that feels modern, confident and calm — built for businesses moving forward. Moneta is a self-initiated concept by Rukuru Studio.',
    sections,
  })
  .commit()

console.log(`Done: Moneta updated (${Object.keys(cache).length} files). The Home thumbnail was left as it was.`)

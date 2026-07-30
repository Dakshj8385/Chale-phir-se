// Scans public/past-trips and public/upcoming-trips and writes JSON manifests
// consumed by the React app. Re-run automatically by scripts/watch-manifest.mjs
// during `npm run dev`, and once up-front as part of `npm run build`.
import { readdirSync, statSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const pastTripsDir = join(rootDir, 'public', 'past-trips')
const upcomingTripsDir = join(rootDir, 'public', 'upcoming-trips')
const dataDir = join(rootDir, 'src', 'data')

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'])
const VIDEO_EXT = new Set(['.mp4', '.webm', '.mov', '.m4v'])
const HEIC_EXT = new Set(['.heic', '.heif'])
// .mov/.m4v often carry HEVC video and metadata-only rotation that browsers
// render inconsistently (sideways video, or nothing at all). When a
// converted .mp4 sibling exists (via `npm run convert-media`), prefer it and
// hide the raw file so the gallery doesn't show the same clip twice.
const PREFER_CONVERTED_VIDEO_EXT = new Set(['.mov', '.m4v'])

const unconvertedWarnings = []

function hasSibling(files, file, newExt) {
  return files.includes(`${basename(file, extname(file))}${newExt}`)
}

function listDirs(dir) {
  try {
    return readdirSync(dir)
      .filter((name) => !name.startsWith('.'))
      .filter((name) => statSync(join(dir, name)).isDirectory())
      .sort((a, b) => a.localeCompare(b))
  } catch {
    return []
  }
}

function listFiles(dir) {
  try {
    return readdirSync(dir)
      .filter((name) => !name.startsWith('.'))
      .filter((name) => statSync(join(dir, name)).isFile())
      .sort((a, b) => a.localeCompare(b))
  } catch {
    return []
  }
}

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function titleCase(slug) {
  return slug
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function buildPastTrips() {
  const locations = listDirs(pastTripsDir)
  return locations.map((folderName) => {
    const folderPath = join(pastTripsDir, folderName)
    const files = listFiles(folderPath)
    const slug = slugify(folderName)

    for (const f of files) {
      const ext = extname(f).toLowerCase()
      if (HEIC_EXT.has(ext) && !hasSibling(files, f, '.jpg')) {
        unconvertedWarnings.push(`past-trips/${folderName}/${f}`)
      }
      if (PREFER_CONVERTED_VIDEO_EXT.has(ext) && !hasSibling(files, f, '.mp4')) {
        unconvertedWarnings.push(`past-trips/${folderName}/${f}`)
      }
    }

    const media = files
      .filter((f) => IMAGE_EXT.has(extname(f).toLowerCase()) || VIDEO_EXT.has(extname(f).toLowerCase()))
      .filter((f) => basename(f, extname(f)).toLowerCase() !== 'cover')
      .filter((f) => !(PREFER_CONVERTED_VIDEO_EXT.has(extname(f).toLowerCase()) && hasSibling(files, f, '.mp4')))
      .map((f) => ({
        type: IMAGE_EXT.has(extname(f).toLowerCase()) ? 'image' : 'video',
        src: `/past-trips/${encodeURIComponent(folderName)}/${encodeURIComponent(f)}`,
        filename: f,
      }))

    const explicitCover = files.find((f) => basename(f, extname(f)).toLowerCase() === 'cover')
    const coverFile = explicitCover ?? files.find((f) => IMAGE_EXT.has(extname(f).toLowerCase()))
    const cover = coverFile
      ? `/past-trips/${encodeURIComponent(folderName)}/${encodeURIComponent(coverFile)}`
      : media.find((m) => m.type === 'image')?.src ?? null

    return {
      slug,
      name: titleCase(folderName),
      cover,
      mediaCount: media.length,
      media,
    }
  })
}

function buildUpcomingTrips() {
  const trips = listDirs(upcomingTripsDir)
  const result = []

  for (const folderName of trips) {
    const folderPath = join(upcomingTripsDir, folderName)
    const files = listFiles(folderPath)
    const infoFile = files.find((f) => f.toLowerCase() === 'info.json')
    if (!infoFile) continue

    let info
    try {
      info = JSON.parse(readFileSync(join(folderPath, infoFile), 'utf-8'))
    } catch (err) {
      console.warn(`[manifest] Skipping ${folderName}: invalid info.json (${err.message})`)
      continue
    }

    for (const f of files) {
      if (HEIC_EXT.has(extname(f).toLowerCase()) && !hasSibling(files, f, '.jpg')) {
        unconvertedWarnings.push(`upcoming-trips/${folderName}/${f}`)
      }
    }

    const explicitCover = files.find((f) => basename(f, extname(f)).toLowerCase() === 'cover')
    const coverFile = explicitCover ?? files.find((f) => IMAGE_EXT.has(extname(f).toLowerCase()))
    const cover = coverFile ? `/upcoming-trips/${encodeURIComponent(folderName)}/${encodeURIComponent(coverFile)}` : null

    const gallery = files
      .filter((f) => IMAGE_EXT.has(extname(f).toLowerCase()))
      .filter((f) => f !== coverFile)
      .map((f) => `/upcoming-trips/${encodeURIComponent(folderName)}/${encodeURIComponent(f)}`)

    result.push({
      slug: slugify(folderName),
      title: info.title ?? titleCase(folderName),
      tagline: info.tagline ?? '',
      description: info.description ?? '',
      startDate: info.startDate ?? null,
      endDate: info.endDate ?? null,
      price: info.price ?? null,
      seatsLeft: info.seatsLeft ?? null,
      highlights: Array.isArray(info.highlights) ? info.highlights : [],
      cover,
      gallery,
    })
  }

  result.sort((a, b) => {
    if (!a.startDate) return 1
    if (!b.startDate) return -1
    return a.startDate.localeCompare(b.startDate)
  })

  return result
}

function main() {
  mkdirSync(dataDir, { recursive: true })

  const pastTrips = buildPastTrips()
  const upcomingTrips = buildUpcomingTrips()

  writeFileSync(join(dataDir, 'pastTrips.generated.json'), JSON.stringify(pastTrips, null, 2))
  writeFileSync(join(dataDir, 'upcomingTrips.generated.json'), JSON.stringify(upcomingTrips, null, 2))

  const stamp = new Date().toISOString()
  console.log(
    `[manifest] ${stamp} — ${pastTrips.length} past trip location(s), ${upcomingTrips.length} upcoming trip(s)`,
  )

  if (unconvertedWarnings.length > 0) {
    console.warn(
      `[manifest] ${unconvertedWarnings.length} file(s) can't be shown as-is (HEIC photo or .mov/.m4v video with no converted copy). Run \`npm run convert-media\` to fix:`,
    )
    for (const w of unconvertedWarnings) console.warn(`  - ${w}`)
  }
}

main()

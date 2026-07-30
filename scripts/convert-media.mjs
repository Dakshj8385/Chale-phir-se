// Converts phone-camera formats that browsers can't reliably display into
// web-friendly ones: HEIC/HEIF photos -> JPEG (via macOS `sips`), and
// MOV/HEVC videos -> H.264 MP4 with rotation baked into the pixels instead
// of left as metadata (via the `ffmpeg-static` binary). Originals are left
// untouched; generate-manifest.mjs prefers the converted sibling when one
// exists. Runs automatically from watch-manifest.mjs (during `npm run dev`)
// and from `npm run build` — `npm run convert-media` is only needed to
// convert files without starting the dev server.
import { readdirSync, statSync, existsSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import ffmpegPath from 'ffmpeg-static'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const mediaDirs = [join(rootDir, 'public', 'past-trips'), join(rootDir, 'public', 'upcoming-trips')]

const HEIC_EXT = new Set(['.heic', '.heif'])
const RAW_VIDEO_EXT = new Set(['.mov', '.m4v'])

function walkFiles(dir) {
  let results = []
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return results
  }
  for (const name of entries) {
    if (name.startsWith('.')) continue
    const full = join(dir, name)
    const stat = statSync(full)
    if (stat.isDirectory()) results = results.concat(walkFiles(full))
    else results.push(full)
  }
  return results
}

function convertHeic(file) {
  const jpgPath = join(file, '..', `${basename(file, extname(file))}.jpg`)
  if (existsSync(jpgPath)) return null
  try {
    execFileSync('sips', ['-s', 'format', 'jpeg', '-Z', '2400', file, '--out', jpgPath], { stdio: 'pipe' })
    return 'converted'
  } catch (err) {
    return `FAILED: ${err.message.split('\n')[0]}`
  }
}

function convertVideo(file) {
  const mp4Path = join(file, '..', `${basename(file, extname(file))}.mp4`)
  if (existsSync(mp4Path)) return null
  try {
    execFileSync(
      ffmpegPath,
      [
        '-y',
        '-i',
        file,
        '-map',
        '0:v:0',
        '-map',
        '0:a:0?',
        '-vf',
        "scale=w='min(1920,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        mp4Path,
      ],
      { stdio: 'pipe' },
    )
    return 'converted'
  } catch (err) {
    return `FAILED: ${err.message.split('\n')[0]}`
  }
}

let sipsChecked = false
let sipsAvailable = false
function hasSips() {
  if (sipsChecked) return sipsAvailable
  sipsChecked = true
  try {
    execFileSync('sips', ['--version'], { stdio: 'pipe' })
    sipsAvailable = true
  } catch {
    sipsAvailable = false
  }
  return sipsAvailable
}

/** Scans public/past-trips and public/upcoming-trips and converts any
 * unconverted HEIC photo or MOV/M4V video it finds. Silent when there is
 * nothing new to do. Returns the number of files actually converted. */
export function convertAllMedia({ quiet = false } = {}) {
  let converted = 0

  for (const dir of mediaDirs) {
    for (const file of walkFiles(dir)) {
      const ext = extname(file).toLowerCase()
      const rel = file.slice(rootDir.length)

      if (HEIC_EXT.has(ext)) {
        if (!hasSips()) {
          if (!quiet) console.log(`[convert-media] ${rel} — SKIPPED (sips not available, macOS only)`)
          continue
        }
        const result = convertHeic(file)
        if (result) {
          converted++
          console.log(`[convert-media] ${rel} — ${result}`)
        }
      } else if (RAW_VIDEO_EXT.has(ext)) {
        const result = convertVideo(file)
        if (result) {
          converted++
          console.log(`[convert-media] ${rel} — ${result}`)
        }
      }
    }
  }

  return converted
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url)
if (isMain) {
  const converted = convertAllMedia()
  console.log(
    converted > 0
      ? `[convert-media] Done — converted ${converted} file(s). Run \`npm run manifest\` (or restart npm run dev) to refresh the site.`
      : '[convert-media] Nothing new to convert.',
  )
}

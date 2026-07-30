// Watches public/past-trips and public/upcoming-trips and, whenever a folder
// or file is added/removed/changed: converts any new HEIC photos/MOV videos
// to web-friendly formats, then regenerates the manifest. This is what makes
// `npm run dev` pick up new trip folders/photos/videos (in whatever format
// the phone saved them as) with zero manual steps.
import chokidar from 'chokidar'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { convertAllMedia } from './convert-media.mjs'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const generatorPath = join(rootDir, 'scripts', 'generate-manifest.mjs')
const watchPaths = [join(rootDir, 'public', 'past-trips'), join(rootDir, 'public', 'upcoming-trips')]

let pending = false
let running = false

function runGenerator() {
  if (running) {
    pending = true
    return
  }
  running = true
  try {
    convertAllMedia()
  } catch (err) {
    console.warn('[manifest] convert-media step failed:', err.message)
  }
  const child = spawn(process.execPath, [generatorPath], { stdio: 'inherit' })
  child.on('exit', () => {
    running = false
    if (pending) {
      pending = false
      runGenerator()
    }
  })
}

let debounceTimer = null
function scheduleRun() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(runGenerator, 200)
}

runGenerator()

chokidar
  .watch(watchPaths, {
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 50 },
  })
  .on('add', scheduleRun)
  .on('unlink', scheduleRun)
  .on('addDir', scheduleRun)
  .on('unlinkDir', scheduleRun)
  .on('change', scheduleRun)

console.log('[manifest] Watching public/past-trips and public/upcoming-trips for changes…')

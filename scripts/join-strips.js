// Joins the sheets of several videos into one, for a journal entry about all of
// them. Run make-strip.js for each video first, into a folder inside the
// entry's own, e.g. `exploring-3d-simulations/fluid`.
//
//   node scripts/join-strips.js <slug> <folder>:<seconds>...
//
// The same seconds go in the entry's `strip.clips`, in the same order.
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const [slug, ...args] = process.argv.slice(2)
if (!slug || args.length < 2) {
  console.error(
    'Usage: node scripts/join-strips.js <slug> <folder>:<seconds>...'
  )
  process.exit(1)
}

const COLUMNS = 8
const FRAMES = COLUMNS * COLUMNS
const out = path.join('public', 'journal', slug)
const clips = args.map((arg) => {
  const [folder, seconds] = arg.split(':')
  return { folder, seconds: Number(seconds) }
})
const total = clips.reduce((sum, { seconds }) => sum + seconds, 0)

// Each video gets frames in proportion to its length, spread evenly over it.
let elapsed = 0
const selections = clips.map(({ seconds }) => {
  const first = Math.round((elapsed / total) * FRAMES)
  elapsed += seconds
  const count = Math.round((elapsed / total) * FRAMES) - first
  return Array.from(
    { length: count },
    (_, i) => `eq(n,${Math.floor(((i + 0.5) / count) * FRAMES)})`
  ).join('+')
})

const tile = `${COLUMNS}x${COLUMNS}`
for (const [file, quality] of [
  ['color.webp', '72'],
  ['mono.webp', '40'],
]) {
  const picked = selections.map(
    (select, i) =>
      `[${i}]format=yuv420p,untile=${tile},select='${select}',setpts=N/25/TB[v${i}]`
  )
  const inputs = clips.map((_, i) => `[v${i}]`).join('')
  execFileSync(
    'ffmpeg',
    [
      ...['-v', 'error', '-y'],
      ...clips.flatMap(({ folder }) => ['-i', path.join(out, folder, file)]),
      '-filter_complex',
      `${picked.join(';')};${inputs}concat=n=${clips.length},tile=${tile}`,
      ...['-frames:v', '1', '-quality', quality, path.join(out, file)],
    ],
    { stdio: 'inherit' }
  )
}
console.log(`${out} (duration: ${total})`)

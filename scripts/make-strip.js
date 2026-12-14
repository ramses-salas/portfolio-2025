// Turns a video into what a journal strip needs (see src/components/VideoStrip.tsx).
// Requires ffmpeg on the PATH.
//
//   node scripts/make-strip.js <video> <slug> [white=0.5] [gray=0.2] [crf=52] [--invert] [--sound]
//
// `white` and `gray` are the brightness cut-offs of the black and white
// version: lower them for darker videos. `crf` is how hard the loop is
// compressed: lower it when fine detail gets lost, for a larger file.
// `--invert` flips the black and white version, for dark shapes on a pale
// background. `--sound` keeps the audio, for a video that is not on Vimeo: the
// page plays the loop muted, and it can be its own `videoURL`.
//
// Writes to public/journal/<slug>/:
//   color.webp, mono.webp  64 frames on an 8x8 sheet
//   loop.webm              silent loop for the entry's own page
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const invert = args.includes('--invert')
const sound = args.includes('--sound')
const [video, slug, white = '0.5', gray = '0.2', crf = '52'] = args.filter(
  (arg) => !arg.startsWith('--')
)
if (!video || !slug) {
  console.error(
    'Usage: node scripts/make-strip.js <video> <slug> [white] [gray] [crf] [--invert] [--sound]'
  )
  process.exit(1)
}

const COLUMNS = 8
const FRAMES = COLUMNS * COLUMNS
const out = path.join('public', 'journal', slug)
fs.mkdirSync(out, { recursive: true })

const duration = Number(
  execFileSync('ffprobe', [
    ...['-v', 'error', '-show_entries', 'format=duration'],
    ...['-of', 'csv=p=0', video],
  ]).toString()
)
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, ...args], {
    stdio: 'inherit',
  })

const size =
  'scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:-1:-1'
const frames = `fps=${FRAMES / duration},${size}`
const tile = `tile=${COLUMNS}x${COLUMNS}`
const [w, g] = [white, gray].map((value) => Math.round(Number(value) * 255))
// The same three steps, with the same grain, as thresholdShader.tsx.
const steps = `lutyuv=y='if(gt(val,${w}),255,if(gt(val,${g}),128,0))'`
// Less grain on dark videos, where it would lift plain black over the cut-off.
const grain = Math.min(14, Math.round(g * 0.2))
// Inverted, a fade from or to black would be a solid white slice at either end.
const negate = `,negate,drawbox=c=black:t=fill:enable='eq(n,0)+eq(n,${FRAMES - 1})'`
const mono = `${frames},format=gray${invert ? negate : ''},noise=alls=${grain}:allf=t,${steps},${tile}`

ffmpeg(
  '-vf',
  `${frames},${tile}`,
  '-frames:v',
  '1',
  '-quality',
  '72',
  `${out}/color.webp`
)
ffmpeg('-vf', mono, '-frames:v', '1', '-quality', '40', `${out}/mono.webp`)
ffmpeg(
  ...(sound ? ['-c:a', 'libopus', '-b:a', '128k'] : ['-an']),
  ...['-vf', 'scale=960:-2', '-c:v', 'libvpx-vp9'],
  ...['-crf', crf, '-b:v', '0', '-g', '240', '-cpu-used', '1'],
  ...['-row-mt', '1', `${out}/loop.webm`]
)
console.log(`${out} (duration: ${Math.round(duration)})`)

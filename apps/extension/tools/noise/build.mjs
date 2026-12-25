// 製作背景噪音的音檔（20261223-190509/R-04）：`node apps/extension/tools/noise/build.mjs [white|cafe|street|rain]`
// 以容器執行 FFmpeg，原始錄音放在本目錄的 source/（不進版控），成品寫到 src/adapter/noise/audio/。
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const IMAGE = 'mwader/static-ffmpeg:8.0'
const TOOL_DIR = dirname(fileURLToPath(import.meta.url))
const SOURCE_DIR = join(TOOL_DIR, 'source')
const OUTPUT_DIR = resolve(TOOL_DIR, '../../src/adapter/noise/audio')

const SAMPLE_RATE = 48000
const LOOP_SECONDS = 60
const FADE_SECONDS = 2
const TARGET_LUFS = -18
const LUFS_TOLERANCE = 0.5
const MAX_TRUE_PEAK_DB = -1
const MAX_ATTEMPTS = 8

const sources = JSON.parse(readFileSync(join(TOOL_DIR, 'sources.json'), 'utf8'))

function ffmpeg(workDir, args) {
  const result = spawnSync(
    'docker',
    [
      'run',
      '--rm',
      '-v',
      `${workDir}:/work`,
      '-w',
      '/work',
      IMAGE,
      '-hide_banner',
      '-nostats',
      '-y',
      ...args,
    ],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  )
  if (result.status !== 0) {
    throw new Error(result.stderr || result.error?.message || 'docker 執行失敗')
  }
  return result.stderr
}

/** 整合響度（LUFS）與真實峰值（dBTP）。 */
function measure(workDir, file) {
  const log = ffmpeg(workDir, [
    '-i',
    file,
    '-af',
    'ebur128=peak=true',
    '-f',
    'null',
    '-',
  ])
  const summary = log.slice(log.lastIndexOf('Summary:'))
  const loudness = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1])
  const truePeak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1])
  if (!Number.isFinite(loudness) || !Number.isFinite(truePeak)) {
    throw new Error(`量不到響度：${summary}`)
  }
  return { loudness, truePeak }
}

/** 產生頭尾相接的 60 秒單聲道 loop.wav（浮點，避免調整響度前就截波）。 */
function makeLoop(workDir, source) {
  const output = [
    '-ac',
    '1',
    '-ar',
    String(SAMPLE_RATE),
    '-c:a',
    'pcm_f32le',
    'loop.wav',
  ]
  if (source.file === null) {
    const noise = `anoisesrc=r=${SAMPLE_RATE}:d=${LOOP_SECONDS}:c=white:a=0.5:seed=1`
    ffmpeg(workDir, ['-f', 'lavfi', '-i', noise, ...output])
    return
  }
  const path = join(SOURCE_DIR, source.file)
  const sha256 = createHash('sha256').update(readFileSync(path)).digest('hex')
  if (sha256 !== source.sha256) {
    throw new Error(`原始檔 ${source.file} 的 SHA-256 不符：${sha256}`)
  }
  copyFileSync(path, join(workDir, source.file))
  // 取 62 秒，把最後 2 秒以等功率曲線交叉淡化到最前 2 秒
  const take = LOOP_SECONDS + FADE_SECONDS
  const filter = [
    `[0:a]aformat=channel_layouts=mono,aresample=${SAMPLE_RATE},asplit=3[a][b][c]`,
    `[a]atrim=${LOOP_SECONDS}:${take},asetpts=PTS-STARTPTS[tail]`,
    `[b]atrim=0:${FADE_SECONDS},asetpts=PTS-STARTPTS[head]`,
    `[c]atrim=${FADE_SECONDS}:${LOOP_SECONDS},asetpts=PTS-STARTPTS[middle]`,
    `[tail][head]acrossfade=d=${FADE_SECONDS}:c1=qsin:c2=qsin[seam]`,
    `[seam][middle]concat=n=2:v=0:a=1[out]`,
  ].join(';')
  ffmpeg(workDir, [
    '-ss',
    String(source.startSeconds),
    '-t',
    String(take),
    '-i',
    source.file,
    '-filter_complex',
    filter,
    '-map',
    '[out]',
    ...output,
  ])
}

/**
 * 以固定增益調到目標響度並限制峰值，編成 Opus 後重新量；限制峰值與編碼會改變響度與峰值，所以依量到的結果校正。
 * 限制器處理接成三份的音訊再取中間一份，讓頭尾仍然相接。
 */
function encode(workDir) {
  let gainDb = TARGET_LUFS - measure(workDir, 'loop.wav').loudness
  let ceilingDb = MAX_TRUE_PEAK_DB - 1
  let result
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const filter = [
      `aloop=loop=2:size=${LOOP_SECONDS * SAMPLE_RATE}`,
      `volume=${gainDb.toFixed(3)}dB`,
      `alimiter=limit=${(10 ** (ceilingDb / 20)).toFixed(5)}:level=false:latency=true`,
      `atrim=start_sample=${LOOP_SECONDS * SAMPLE_RATE}:end_sample=${2 * LOOP_SECONDS * SAMPLE_RATE}`,
      'asetpts=PTS-STARTPTS',
    ].join(',')
    ffmpeg(workDir, [
      '-i',
      'loop.wav',
      '-af',
      filter,
      '-c:a',
      'libopus',
      '-b:a',
      '64k',
      'out.ogg',
    ])
    result = measure(workDir, 'out.ogg')
    const loudnessError = TARGET_LUFS - result.loudness
    const peakExcess = result.truePeak - MAX_TRUE_PEAK_DB
    if (Math.abs(loudnessError) <= 0.1 && peakExcess <= 0) {
      break
    }
    gainDb += loudnessError
    if (peakExcess > 0) {
      ceilingDb -= peakExcess + 0.2
    }
  }
  if (Math.abs(result.loudness - TARGET_LUFS) > LUFS_TOLERANCE) {
    throw new Error(
      `編碼後的平均響度 ${result.loudness} LUFS 與 ${TARGET_LUFS} LUFS 相差超過 ${LUFS_TOLERANCE}`,
    )
  }
  if (result.truePeak > MAX_TRUE_PEAK_DB) {
    throw new Error(
      `編碼後的真實峰值 ${result.truePeak} dBTP 超過 ${MAX_TRUE_PEAK_DB} dBTP`,
    )
  }
  return result
}

function build(source) {
  const workDir = mkdtempSync(join(tmpdir(), 'linguaflow-noise-'))
  try {
    makeLoop(workDir, source)
    const { loudness, truePeak } = encode(workDir)
    mkdirSync(OUTPUT_DIR, { recursive: true })
    copyFileSync(
      join(workDir, 'out.ogg'),
      join(OUTPUT_DIR, `${source.type}.ogg`),
    )
    console.log(`${source.type}.ogg：${loudness} LUFS、${truePeak} dBTP`)
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

const only = process.argv[2]
const selected = sources.filter(
  (source) => only === undefined || source.type === only,
)
if (selected.length === 0) {
  console.error(`沒有這種噪音：${only}`)
  process.exit(1)
}
for (const source of selected) {
  try {
    build(source)
  } catch (error) {
    console.error(`${source.type}（${source.name}）製作失敗：${error.message}`)
    process.exit(1)
  }
}

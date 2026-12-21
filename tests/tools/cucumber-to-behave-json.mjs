// 把 Cucumber-JVM 的 JSON 報告（`-Dcucumber.plugin=json:<檔案>`）轉成 behave `-f json` 的格式，
// 讓 bdd 的 verify_result.py 以 `--behave <轉換後的檔案> .` 比對 backend 與 database 端點的結果。
//
// 用法：node tests/tools/cucumber-to-behave-json.mjs <cucumber.json> <behave.json>
//
// 轉換：
//   ・每個 scenario 加上 `location`（相對於專案根目錄的 feature 路徑加行號）與 `status`；
//   ・Background 的步驟併到後面的 scenario 之前，Background 失敗時 scenario 才不會被當成沒有執行；
//   ・pending、undefined、ambiguous 的步驟都視為失敗。
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const FAILED = new Set(['failed', 'undefined', 'ambiguous', 'pending'])

function featurePath(uri) {
  const path = uri.startsWith('file:') ? fileURLToPath(uri) : resolve(ROOT, uri)
  return relative(ROOT, path).replaceAll('\\', '/')
}

function convertStep(step) {
  const result = { ...step.result }
  if (FAILED.has(result.status)) {
    result.error_message =
      result.error_message ??
      `步驟狀態：${result.status}（沒有對應的 step definition 或尚未完成）`
    result.status = 'failed'
  }
  return { ...step, result }
}

function convertFeature(feature) {
  const path = featurePath(feature.uri)
  const elements = []
  let background = []
  for (const element of feature.elements ?? []) {
    if (element.type === 'background') {
      background = (element.steps ?? []).map(convertStep)
      continue
    }
    const steps = [...background, ...(element.steps ?? []).map(convertStep)]
    background = []
    const statuses = steps.map((step) => step.result.status)
    const status = statuses.includes('failed')
      ? 'failed'
      : statuses.length > 0 && statuses.every((value) => value === 'passed')
        ? 'passed'
        : 'skipped'
    elements.push({
      ...element,
      type: 'scenario',
      location: `${path}:${element.line}`,
      status,
      steps,
    })
  }
  return { ...feature, location: `${path}:${feature.line ?? 1}`, elements }
}

const [input, output] = process.argv.slice(2)
if (!input || !output) {
  console.error(
    '用法：node tests/tools/cucumber-to-behave-json.mjs <cucumber.json> <behave.json>',
  )
  process.exit(2)
}
const report = JSON.parse(readFileSync(input, 'utf8'))
writeFileSync(output, JSON.stringify(report.map(convertFeature), null, 2))

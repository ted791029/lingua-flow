#!/usr/bin/env bash
# 連續 10 次執行全部驗收情境（e2e、backend、database），比對每次通過與失敗的清單是否完全相同（NFR-016）。
# 測試只連本機的假 YouTube 頁面、插件測試版的假翻譯與假 Claude API，不連真實的外部服務（R-17）。
# 不一致時列出不穩定的 Example；修正其等待或資料清除後再執行。
set -u
cd "$(dirname "$0")/../.."
RUNS="${RUNS:-10}"
OUT="$(mktemp -d)"
echo "輸出資料夾：$OUT"

# 從 Playwright 的 JSON 報告與 cucumber 的 JSON 報告各列出「名稱<TAB>狀態」
list_playwright() {
  node -e '
    const r = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const rows = [];
    const walk = (s) => { (s.specs || []).forEach((sp) => sp.tests.forEach((t) => rows.push(sp.title + "\t" + t.status))); (s.suites || []).forEach(walk); };
    (r.suites || []).forEach(walk);
    console.log(rows.sort().join("\n"));
  ' "$1"
}
list_cucumber() {
  node -e '
    const features = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const rows = [];
    for (const f of features) for (const e of f.elements || []) {
      const ok = (e.steps || []).every((s) => s.result && s.result.status === "passed");
      rows.push(f.name + " / " + e.name + "\t" + (ok ? "passed" : "failed"));
    }
    console.log(rows.sort().join("\n"));
  ' "$1"
}

for run in $(seq 1 "$RUNS"); do
  echo "=== 第 $run / $RUNS 次 ==="
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e-$run.json" npm test -w e2e -- --reporter=json > /dev/null 2>&1 || true
  mvn -q -f apps/backend/pom.xml test -Dtest=RunBackendFeaturesTest "-Dcucumber.plugin=json:$OUT/backend-$run.json" > /dev/null 2>&1 || true
  mvn -q -f apps/backend/pom.xml test -Dtest=RunDatabaseFeaturesTest "-Dcucumber.plugin=json:$OUT/database-$run.json" > /dev/null 2>&1 || true
  { list_playwright "$OUT/e2e-$run.json"; list_cucumber "$OUT/backend-$run.json"; list_cucumber "$OUT/database-$run.json"; } > "$OUT/result-$run.txt"
  echo "  通過 $(grep -c -P '\t(passed|expected)$' "$OUT/result-$run.txt")，其他 $(grep -vc -P '\t(passed|expected)$' "$OUT/result-$run.txt")"
done

status=0
for run in $(seq 2 "$RUNS"); do
  if ! diff -q "$OUT/result-1.txt" "$OUT/result-$run.txt" > /dev/null; then
    status=1
    echo "第 $run 次與第 1 次不同的 Example："
    diff "$OUT/result-1.txt" "$OUT/result-$run.txt" | grep '^[<>]' | cut -f1
  fi
done
if [ "$status" -eq 0 ]; then
  echo "$RUNS 次的通過與失敗清單完全相同。"
else
  echo "有不穩定的 Example，請修正其等待或資料清除後再執行。"
fi
exit "$status"

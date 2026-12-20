import { DICT_SCHEMA, db } from '../../../support/db'
import {
  ECDICT,
  ECDICT_UPDATED,
  importDictionary,
  JAPANESE,
} from '../../../support/dictionaryImport'
import type { World } from '../../shared/World'

/** 刪除測試辭典結構中所有語言的辭典內容；Example 結束後要還原。 */
export async function clearDictionary(world: World): Promise<void> {
  world.dictionaryChanged = true
  await db().query(`DELETE FROM \`${DICT_SCHEMA}\`.dictionary_inflections`)
  await db().query(`DELETE FROM \`${DICT_SCHEMA}\`.dictionary_entries`)
}

/** 另開行程以辭典檔執行辭典匯入命令；後端服務不重新啟動。 */
export async function runImport(world: World, updated: boolean): Promise<void> {
  world.dictionaryChanged = true
  await importDictionary('en', updated ? ECDICT_UPDATED : ECDICT)
}

/** 以同一個匯入命令重新匯入原本的測試辭典；失敗時整次測試失敗。 */
export async function restoreDictionary(world: World): Promise<void> {
  if (!world.dictionaryChanged) {
    return
  }
  await importDictionary('en', ECDICT)
  await importDictionary('ja', JAPANESE)
  world.dictionaryChanged = false
}

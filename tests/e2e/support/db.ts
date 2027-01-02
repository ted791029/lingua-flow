import mysql from 'mysql2/promise'
import { DICT_SCHEMA, readDotEnv, USER_SCHEMA } from './env'

let pool: mysql.Pool | undefined

/** 連到測試資料庫的連線池；帳密來自根目錄的 .env。 */
export function db(): mysql.Pool {
  if (pool === undefined) {
    const env = readDotEnv()
    pool = mysql.createPool({
      host: '127.0.0.1',
      port: Number(env.DB_PORT ?? 3306),
      user: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      charset: 'utf8mb4',
      connectionLimit: 4,
      multipleStatements: false,
    })
  }
  return pool
}

/** 使用者資料表（每個案例前清除；辭典是固定資料，不清除）。 */
const USER_TABLES = [
  'example_sentences',
  'vocabulary_entries',
  'study_time_records',
  'shadowing_records',
  'review_progress',
  'voice_choices',
]

export async function clearUserData(): Promise<void> {
  const connection = await db().getConnection()
  try {
    await connection.query('SET FOREIGN_KEY_CHECKS = 0')
    for (const table of USER_TABLES) {
      const [rows] = await connection.query(
        'SELECT 1 FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
        [USER_SCHEMA, table],
      )
      if ((rows as unknown[]).length > 0) {
        await connection.query(`TRUNCATE TABLE \`${USER_SCHEMA}\`.\`${table}\``)
      }
    }
    // settings 只有遷移建立的唯一一列，不能清掉；只把母語與學習語言改為空
    const [settingsTable] = await connection.query(
      'SELECT 1 FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
      [USER_SCHEMA, 'settings'],
    )
    if ((settingsTable as unknown[]).length > 0) {
      await connection.query(
        `UPDATE \`${USER_SCHEMA}\`.settings SET native_language = NULL, learning_language = NULL WHERE id = 1`,
      )
    }
    await connection.query('SET FOREIGN_KEY_CHECKS = 1')
  } finally {
    connection.release()
  }
}

/** 還原介面翻譯：在一筆交易中清掉所有語言，再寫入內建翻譯；內建翻譯的版本紀錄不變。 */
export async function restoreInterfaceTexts(
  translations: ReadonlyMap<string, Readonly<Record<string, string>>>,
): Promise<void> {
  const rows = [...translations].flatMap(([language, texts]) =>
    Object.entries(texts).map(([code, content]) => [language, code, content]),
  )
  const connection = await db().getConnection()
  try {
    await connection.beginTransaction()
    await connection.query(`DELETE FROM \`${USER_SCHEMA}\`.interface_texts`)
    await connection.query(
      `INSERT INTO \`${USER_SCHEMA}\`.interface_texts (language, code, content) VALUES ?`,
      [rows],
    )
    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export { DICT_SCHEMA, USER_SCHEMA }

import { createBdd, type DataTable } from 'playwright-bdd'
import {
  assertNothingMoreSpoken,
  assertNothingSpoken,
  assertOnlineReceivedOnly,
  assertRestarted,
  assertSpeechFailed,
  assertSpeechUnavailable,
  assertSpoken,
  assertSpokenByLocal,
  assertSpokenWithVoice,
  assertStartedWithin,
  assertStopped,
  cutOnlineSpeech,
  pressSpeak,
  removeVoice,
  setSpeechDuration,
  silenceOnlineSpeech,
  useBothVoices,
  useLocalVoice,
  useNoVoice,
  useOnlineVoice,
  useVoices,
} from '../../../drivers/modules/發音/SpeechDriver'
import { test } from '../../fixtures'

const { Step, Then } = createBdd(test)

Step('電腦有下列語音：', async ({ world }, dataTable: DataTable) => {
  await useVoices(
    world,
    dataTable.hashes().map((row) => ({
      name: row['名稱'] as string,
      language: row['語言'] as string,
      kind: row['種類'] as string,
    })),
  )
})

Step('從電腦移除語音 {string}', async ({ world }, 語音: string) => {
  await removeVoice(world, 語音)
})

Step('電腦有 {string} 的本機語音', async ({ world }, 語言: string) => {
  await useLocalVoice(world, 語言)
})

Step(
  '電腦有 {string} 的本機語音與線上語音',
  async ({ world }, 語言: string) => {
    await useBothVoices(world, 語言)
  },
)

Step('電腦只有 {string} 的線上語音', async ({ world }, 語言: string) => {
  await useOnlineVoice(world, 語言)
})

Step('電腦沒有 {string} 的語音', async ({ world }, 語言: string) => {
  await useNoVoice(world, 語言)
})

Step('每次發音要 {int} 秒才念完', async ({ world }, 秒數: number) => {
  await setSpeechDuration(world, 秒數)
})

Step('線上語音連不上網路', async ({ world }) => {
  await cutOnlineSpeech(world)
})

Step('線上語音沒有回應', async ({ world }) => {
  await silenceOnlineSpeech(world)
})

Step('按下卡片的發音', async ({ world }) => {
  await pressSpeak(world)
})

Then('沒有念出任何內容', async ({ world }) => {
  await assertNothingSpoken(world)
})

Then('沒有再念出任何內容', async ({ world }) => {
  await assertNothingMoreSpoken(world)
})

Then(
  '以 {string} 念出 {string}',
  async ({ world }, 語言: string, 文字: string) => {
    await assertSpoken(world, 語言, 文字)
  },
)

Then(
  '以 {string} 的本機語音念出 {string}',
  async ({ world }, 語言: string, 文字: string) => {
    await assertSpokenByLocal(world, 語言, 文字)
  },
)

Then('停下前一次，從頭念出 {string}', async ({ world }, 文字: string) => {
  await assertRestarted(world, 文字)
})

Then('已停止念 {string}', async ({ world }, 文字: string) => {
  await assertStopped(world, 文字)
})

Then('卡片的發音不能按，並說明原因', async ({ world }) => {
  await assertSpeechUnavailable(world)
})

Then(
  '卡片說明無法發音是因為 {string}，並且可以再按一次',
  async ({ world }, 原因: string) => {
    await assertSpeechFailed(world, 原因)
  },
)

Then(
  '在 {int} 秒內開始念 {string}',
  async ({ world }, 秒數: number, 文字: string) => {
    await assertStartedWithin(world, 秒數, 文字)
  },
)

Then(
  '線上語音只收到 {string} 與語言 {string}',
  async ({ world }, 文字: string, 語言: string) => {
    await assertOnlineReceivedOnly(world, 文字, 語言)
  },
)

Then(
  '以語音 {string} 念出 {string}',
  async ({ world }, 語音: string, 文字: string) => {
    await assertSpokenWithVoice(world, 語音, 文字)
  },
)

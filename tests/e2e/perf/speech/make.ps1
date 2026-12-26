# 以 Windows 內建的語音合成產生量測用的 3 段說話的聲音（英文 2 段、中文 1 段），輸出到本資料夾。
# videoBlurAudio.spec.ts 使用；音檔不進版控。執行：powershell -ExecutionPolicy Bypass -File tests/e2e/perf/speech/make.ps1
# 本檔含中文，須保留 UTF-8 BOM，Windows PowerShell 5.1 才讀得正確。
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech

$clips = @(
    @{
        File    = 'en-1.wav'
        Culture = 'en-US'
        Gender  = 'Female'
        Text    = @'
Good morning, and welcome back to the channel. Today we are going to talk about how people learn a new language by listening. Many students read very well, but they find it hard to follow a conversation at normal speed. The reason is simple. In real speech, words run together, small sounds disappear, and the speaker rarely pauses between sentences. If you practise a little every day, your ears slowly get used to the rhythm. Start with short clips, listen twice, and then check the subtitles to see what you missed.
'@
    }
    @{
        File    = 'en-2.wav'
        Culture = 'en-US'
        Gender  = 'Male'
        Text    = @'
Last weekend I took the train to a small town by the coast. The weather report promised sunshine, but it started raining just as we arrived. We found a little cafe near the harbor and ordered fresh fish, hot bread, and two cups of strong coffee. The owner told us that the fishing boats leave at five in the morning and usually come back before noon. In the afternoon the sky finally cleared, so we walked along the beach and watched the seabirds until it was time to go home.
'@
    }
    @{
        File    = 'zh-1.wav'
        Culture = 'zh-TW'
        Gender  = 'Female'
        Text    = @'
大家好，歡迎收看今天的節目。今天想和各位聊一聊，怎麼樣利用零碎的時間練習聽力。很多人覺得自己看得懂文章，可是一聽別人說話，就跟不上速度。其實這是很正常的現象，因為說話的時候，字和字常常連在一起，有些聲音也會變得很輕。建議大家每天花十分鐘，先不看字幕聽一遍，再打開字幕對照，把沒有聽懂的地方記下來。只要持續一段時間，耳朵就會慢慢習慣，理解的速度也會跟著提升。
'@
    }
)

$synthesizer = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(
        48000,
        [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
        [System.Speech.AudioFormat.AudioChannel]::Mono)
    foreach ($clip in $clips) {
        $voice = $synthesizer.GetInstalledVoices() |
            Where-Object {
                $_.Enabled -and
                $_.VoiceInfo.Culture.Name -eq $clip.Culture -and
                $_.VoiceInfo.Gender -eq $clip.Gender
            } |
            Select-Object -First 1
        if ($null -eq $voice) {
            throw "缺少 $($clip.Culture) 的 $($clip.Gender) 語音，無法產生 $($clip.File)"
        }
        $synthesizer.SelectVoice($voice.VoiceInfo.Name)
        $path = Join-Path $PSScriptRoot $clip.File
        $synthesizer.SetOutputToWaveFile($path, $format)
        $synthesizer.Speak($clip.Text)
        $synthesizer.SetOutputToNull()
        # 48 kHz、16 位元、單聲道每秒 96000 位元組
        $seconds = ((Get-Item -LiteralPath $path).Length - 44) / 96000
        Write-Output ('{0}  {1}  {2:N1} 秒' -f $clip.File, $voice.VoiceInfo.Name, $seconds)
        if ($seconds -lt 20) {
            throw "$($clip.File) 不到 20 秒"
        }
    }
}
finally {
    $synthesizer.Dispose()
}

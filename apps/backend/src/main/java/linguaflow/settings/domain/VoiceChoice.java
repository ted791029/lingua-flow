package linguaflow.settings.domain;

/** 一種學習語言選的語音：語音的識別與名稱照瀏覽器提供的內容；沒有選過就是「自動」。 */
public final class VoiceChoice {

    /** 識別與名稱的長度上限（ChosenVoice.yaml）。 */
    private static final int MAX_LENGTH = 512;

    private static final VoiceChoice AUTOMATIC = new VoiceChoice(null, null);

    private final String voiceId;
    private final String voiceName;

    private VoiceChoice(String voiceId, String voiceName) {
        this.voiceId = voiceId;
        this.voiceName = voiceName;
    }

    public static VoiceChoice automatic() {
        return AUTOMATIC;
    }

    /** @throws IllegalArgumentException 識別或名稱是空白或過長 */
    public static VoiceChoice of(String voiceId, String voiceName) {
        return new VoiceChoice(requireContent(voiceId), requireContent(voiceName));
    }

    public boolean isAutomatic() {
        return voiceId == null;
    }

    /** 「自動」時為 null。 */
    public String getVoiceId() {
        return voiceId;
    }

    /** 「自動」時為 null。 */
    public String getVoiceName() {
        return voiceName;
    }

    private static String requireContent(String value) {
        if (value == null || value.isBlank() || value.codePointCount(0, value.length()) > MAX_LENGTH) {
            throw new IllegalArgumentException("語音的識別與名稱不能是空白，也不能超過 " + MAX_LENGTH + " 個字");
        }
        return value;
    }
}

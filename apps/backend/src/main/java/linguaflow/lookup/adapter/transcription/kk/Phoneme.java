package linguaflow.lookup.adapter.transcription.kk;

import java.util.Arrays;
import java.util.List;

/** 一個 ARPAbet 音素；母音的名稱後面帶重音數字（0 無重音、1 主重音、2 次重音），子音的 {@code stress} 為 -1。 */
record Phoneme(String name, int stress) {

    static List<Phoneme> parse(String arpabet) {
        return Arrays.stream(arpabet.strip().split("\\s+")).map(Phoneme::of).toList();
    }

    private static Phoneme of(String written) {
        char last = written.charAt(written.length() - 1);
        return Character.isDigit(last)
                ? new Phoneme(written.substring(0, written.length() - 1), last - '0')
                : new Phoneme(written, -1);
    }

    boolean isVowel() {
        return stress >= 0;
    }

    boolean isUnstressed(String vowel) {
        return stress == 0 && name.equals(vowel);
    }
}

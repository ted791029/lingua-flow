package linguaflow.lookup.adapter.transcription.kk;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** 把一種 ARPAbet 念法轉成 KK 音標（20261230-233556/R-01）。 */
final class ArpabetToKk {

    private static final Map<String, String> VOWELS = Map.ofEntries(Map.entry("AA", "ɑ"), Map.entry("AE", "æ"),
            Map.entry("AH", "ʌ"), Map.entry("AO", "ɔ"), Map.entry("AW", "aʊ"), Map.entry("AY", "aɪ"),
            Map.entry("EH", "ɛ"), Map.entry("ER", "ɝ"), Map.entry("EY", "e"), Map.entry("IH", "ɪ"),
            Map.entry("IY", "i"), Map.entry("OW", "o"), Map.entry("OY", "ɔɪ"), Map.entry("UH", "ʊ"),
            Map.entry("UW", "u"));

    /** 沒有列出的子音用同名的小寫字母。 */
    private static final Map<String, String> CONSONANTS = Map.of("CH", "tʃ", "DH", "ð", "HH", "h", "JH", "dʒ",
            "NG", "ŋ", "SH", "ʃ", "TH", "θ", "Y", "j", "ZH", "ʒ");

    /** 這些子音後面的 AH L 不寫成成節子音。 */
    private static final Set<String> NO_SYLLABIC_L_AFTER = Set.of("R", "W", "Y", "L", "HH", "NG");

    private static final String SYLLABIC_L = "ḷ";
    private static final String SYLLABIC_N = "ṇ";
    private static final String PRIMARY_MARK = "ˋ";
    private static final String SECONDARY_MARK = "ˏ";

    private ArpabetToKk() {
    }

    /** 轉換後的一個音：寫法、是否為音節核心、重音（子音為 -1）與原本的 ARPAbet。 */
    private record Sound(String symbol, boolean nucleus, int stress, String arpabet) {
    }

    /** @param arpabet 以空白分隔的音素，母音帶重音數字 */
    static String convert(String arpabet) {
        List<Phoneme> phonemes = Phoneme.parse(arpabet);
        boolean multiSyllable = phonemes.stream().filter(Phoneme::isVowel).count() > 1;
        return write(sounds(phonemes, multiSyllable), multiSyllable);
    }

    private static List<Sound> sounds(List<Phoneme> phonemes, boolean multiSyllable) {
        List<Sound> sounds = new ArrayList<>();
        for (int i = 0; i < phonemes.size(); i++) {
            Phoneme phoneme = phonemes.get(i);
            if (multiSyllable && phoneme.isUnstressed("AH")) {
                String syllabic = syllabicAt(phonemes, i);
                if (syllabic != null) {
                    sounds.add(new Sound(syllabic, true, 0, phonemes.get(i + 1).name()));
                    i++;
                    continue;
                }
            }
            sounds.add(new Sound(symbol(phoneme, multiSyllable), phoneme.isVowel(), phoneme.stress(),
                    phoneme.name()));
        }
        return sounds;
    }

    /** 從無重音的 AH 開始可以寫成的成節子音；不能時為 null。 */
    private static String syllabicAt(List<Phoneme> phonemes, int index) {
        if (index == 0 || index + 1 >= phonemes.size() || phonemes.get(index - 1).isVowel()) {
            return null;
        }
        String before = phonemes.get(index - 1).name();
        String next = phonemes.get(index + 1).name();
        String after = index + 2 < phonemes.size() ? phonemes.get(index + 2).name() : null;
        if ("L".equals(next)) {
            boolean allowed = !NO_SYLLABIC_L_AFTER.contains(before)
                    && (after == null || "Z".equals(after) || "D".equals(after));
            return allowed ? SYLLABIC_L : null;
        }
        if ("N".equals(next)) {
            boolean dWithoutN = "D".equals(before) && (index < 2 || !"N".equals(phonemes.get(index - 2).name()));
            boolean allowed = (Set.of("S", "Z", "T").contains(before) || dWithoutN)
                    && (after == null || Set.of("Z", "T", "S", "D").contains(after));
            return allowed ? SYLLABIC_N : null;
        }
        return null;
    }

    private static String symbol(Phoneme phoneme, boolean multiSyllable) {
        if (!phoneme.isVowel()) {
            return CONSONANTS.getOrDefault(phoneme.name(), phoneme.name().toLowerCase(Locale.ROOT));
        }
        if (phoneme.isUnstressed("AH")) {
            return "ə";
        }
        if (phoneme.isUnstressed("ER")) {
            return "ɚ";
        }
        if (multiSyllable && phoneme.isUnstressed("IY")) {
            return "ɪ";
        }
        return VOWELS.get(phoneme.name());
    }

    /** 在重音音節的開頭加上重音記號；只有一個音節的字不標。 */
    private static String write(List<Sound> sounds, boolean multiSyllable) {
        List<Integer> nuclei = new ArrayList<>();
        for (int i = 0; i < sounds.size(); i++) {
            if (sounds.get(i).nucleus()) {
                nuclei.add(i);
            }
        }
        String[] marks = new String[sounds.size()];
        for (int syllable = 0; multiSyllable && syllable < nuclei.size(); syllable++) {
            int stress = sounds.get(nuclei.get(syllable)).stress();
            boolean beforePrimary = syllable + 1 < nuclei.size() && sounds.get(nuclei.get(syllable + 1)).stress() == 1;
            String mark = stress == 1 ? PRIMARY_MARK : stress == 2 && !beforePrimary ? SECONDARY_MARK : null;
            if (mark != null) {
                int start = syllable == 0 ? 0 : onsetStart(sounds, nuclei.get(syllable - 1), nuclei.get(syllable));
                marks[start] = mark;
            }
        }
        StringBuilder written = new StringBuilder();
        for (int i = 0; i < sounds.size(); i++) {
            if (marks[i] != null) {
                written.append(marks[i]);
            }
            written.append(sounds.get(i).symbol());
        }
        return written.toString();
    }

    private static int onsetStart(List<Sound> sounds, int previousNucleus, int nucleus) {
        List<String> cluster = sounds.subList(previousNucleus + 1, nucleus).stream().map(Sound::arpabet).toList();
        return nucleus - Syllables.onsetLength(cluster);
    }
}

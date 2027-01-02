package linguaflow.lookup.adapter.transcription.kk;

import java.util.List;
import java.util.Set;

/** 拆音節：母音之間的子音盡量歸給後面的音節，只要它們是英文允許的音節開頭。 */
final class Syllables {

    /** 英文允許的兩個與三個子音的開頭（ARPAbet）；單一子音除了 NG 都可以。 */
    private static final Set<String> CLUSTERS = Set.of(
            "P R", "P L", "B R", "B L", "T R", "D R", "K R", "K L", "G R", "G L", "F R", "F L", "TH R", "SH R",
            "T W", "D W", "K W", "G W", "S W", "TH W", "HH W",
            "S P", "S T", "S K", "S M", "S N", "S L", "S F",
            "P Y", "B Y", "T Y", "D Y", "K Y", "G Y", "F Y", "V Y", "TH Y", "S Y", "Z Y", "HH Y", "M Y", "N Y",
            "L Y",
            "S P R", "S P L", "S T R", "S K R", "S K L", "S K W", "S P Y", "S T Y", "S K Y");

    private Syllables() {
    }

    /** 一串子音中，歸給後面那個音節的個數。 */
    static int onsetLength(List<String> consonants) {
        for (int length = Math.min(3, consonants.size()); length > 1; length--) {
            if (CLUSTERS.contains(String.join(" ", consonants.subList(consonants.size() - length, consonants.size())))) {
                return length;
            }
        }
        return consonants.isEmpty() || "NG".equals(consonants.get(consonants.size() - 1)) ? 0 : 1;
    }
}

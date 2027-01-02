package linguaflow.lookup.adapter.transcription.kk;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;

import linguaflow.lookup.domain.TranscriptionLabel;
import linguaflow.lookup.domain.TranscriptionReading;

/** 決定一個字要列哪幾種念法與各自的標示（20261230-233556/R-01）。 */
final class KkReadings {

    private KkReadings() {
    }

    /**
     * 列在標示檔的字只採用標示檔寫的念法，依標示排序；其餘列出來源的全部念法、依來源的順序、不標示。
     * 轉換後相同的合併。
     *
     * @param variants 來源檔中這個字的全部 ARPAbet 念法
     * @param labelled 標示檔中這個字的念法，沒有列在標示檔時為空
     */
    static List<TranscriptionReading> of(List<String> variants, Map<TranscriptionLabel, String> labelled,
            UnaryOperator<String> toKk) {
        Map<String, TranscriptionLabel> readings = new LinkedHashMap<>();
        if (labelled.isEmpty()) {
            distinctVariants(variants).forEach(variant -> readings.put(toKk.apply(variant), null));
        } else {
            for (TranscriptionLabel label : TranscriptionLabel.values()) {
                String arpabet = labelled.get(label);
                if (arpabet != null) {
                    readings.putIfAbsent(toKk.apply(arpabet), label);
                }
            }
        }
        List<TranscriptionReading> result = new ArrayList<>(readings.size());
        readings.forEach((text, label) -> result.add(new TranscriptionReading(text, label)));
        return result;
    }

    /** 更正清單列出的字：依清單的順序、不標示，轉換後相同的合併。 */
    static List<TranscriptionReading> corrected(List<String> variants, UnaryOperator<String> toKk) {
        return variants.stream().map(toKk).distinct().map(text -> new TranscriptionReading(text, null)).toList();
    }

    /** 單音節的字只差有無重音時視為同一種，只留第一種。 */
    private static Iterable<String> distinctVariants(List<String> variants) {
        Map<String, String> distinct = new LinkedHashMap<>();
        for (String variant : variants) {
            List<Phoneme> phonemes = Phoneme.parse(variant);
            boolean monosyllable = phonemes.stream().filter(Phoneme::isVowel).count() == 1;
            String key = monosyllable
                    ? phonemes.stream().map(Phoneme::name).collect(Collectors.joining(" "))
                    : variant;
            distinct.putIfAbsent(key, variant);
        }
        return distinct.values();
    }
}

package linguaflow.lookup.adapter.transcription.kk;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import linguaflow.lookup.domain.TranscriptionLabel;
import linguaflow.lookup.domain.TranscriptionReading;

/** 挑選念法與標示、拆音節與讀檔的規則（20261230-233556/R-01）。 */
class KkReadingsTest {

    @Test
    void labelledWordUsesOnlyLabelledReadingsInLabelOrder() {
        assertThat(readings(List.of("R EH1 D", "R IY1 D"),
                Map.of(TranscriptionLabel.PAST, "R EH1 D", TranscriptionLabel.PRESENT, "R IY1 D")))
                .containsExactly("PRESENT rid", "PAST rɛd");
        assertThat(readings(List.of("P R EH1 Z AH0 N T", "P R IY0 Z EH1 N T", "P ER0 Z EH1 N T"),
                Map.of(TranscriptionLabel.VERB, "P R IY0 Z EH1 N T", TranscriptionLabel.NOUN, "P R EH1 Z AH0 N T")))
                .containsExactly("NOUN ˋprɛzṇt", "VERB prɪˋzɛnt");
    }

    @Test
    void unlabelledWordKeepsAllReadingsInSourceOrder() {
        assertThat(readings(List.of("IY1 DH ER0", "AY1 DH ER0"), Map.of())).containsExactly("ˋiðɚ", "ˋaɪðɚ");
    }

    @Test
    void monosyllableDifferingOnlyInStressKeepsFirst() {
        assertThat(readings(List.of("AH1 V", "AH0 V"), Map.of())).containsExactly("ʌv");
        assertThat(readings(List.of("AH0", "EY1"), Map.of())).containsExactly("ə", "e");
    }

    @Test
    void identicalConvertedReadingsAreMerged() {
        assertThat(readings(List.of("HH AE1 P IY0", "HH AE1 P IH0"), Map.of())).containsExactly("ˋhæpɪ");
    }

    @Test
    void onsetIsLongestAllowedCluster() {
        assertThat(Syllables.onsetLength(List.of())).isZero();
        assertThat(Syllables.onsetLength(List.of("NG"))).isZero();
        assertThat(Syllables.onsetLength(List.of("M", "P"))).isEqualTo(1);
        assertThat(Syllables.onsetLength(List.of("P", "L"))).isEqualTo(2);
        assertThat(Syllables.onsetLength(List.of("K", "S", "T", "R"))).isEqualTo(3);
    }

    @Test
    void filesAreReadTheSameWithCrlf() {
        String lf = "a AH0\na(2) EY1\nread R EH1 D # note\n";
        String crlf = lf.replace("\n", "\r\n");
        assertThat(TranscriptionFiles.pronunciations(crlf))
                .isEqualTo(TranscriptionFiles.pronunciations(lf))
                .containsEntry("a", List.of("AH0", "EY1"))
                .containsEntry("read", List.of("R EH1 D"));
        assertThat(TranscriptionFiles.labels("# 說明\r\nread\tpast\tR EH1 D\r\n"))
                .isEqualTo(Map.of("read", Map.of(TranscriptionLabel.PAST, "R EH1 D")));
        assertThat(TranscriptionFiles.digest(crlf)).isEqualTo(TranscriptionFiles.digest(lf));
    }

    private static List<String> readings(List<String> variants, Map<TranscriptionLabel, String> labelled) {
        return KkReadings.of(variants, labelled, ArpabetToKk::convert).stream().map(KkReadingsTest::written).toList();
    }

    private static String written(TranscriptionReading reading) {
        return reading.getLabel().map(label -> label.name() + " ").orElse("") + reading.getText();
    }
}

package linguaflow.lookup.adapter.transcription.kk;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import linguaflow.lookup.domain.Transcription;
import linguaflow.lookup.domain.TranscriptionReading;
import linguaflow.shared.domain.MatchKey;

/** R-02 英文的查詢步驟與對照表，以產品附上的正式資料檢查（20261230-233556/R-01、R-02）。 */
class KkLookUpTest {

    private static Map<String, List<TranscriptionReading>> entries;

    @BeforeAll
    static void readProductionData() {
        entries = KkTranscriptionSource.entries(read("cmudict.dict"), read("heteronyms.txt"),
                read("corrections.txt"));
    }

    /** 點選的字只有一段，回覆查到的全部念法（以 {@code |} 分開）。 */
    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource(delimiter = ';', quoteCharacter = '"', value = {
            // 對照表
            "U.S; Y UW2 EH1 S",
            "u.s; Y UW2 EH1 S",
            "a.m; EY2 EH1 M",
            "p.m; P IY1 EH1 M",
            "u.s.,; Y UW2 EH1 S",
            "goin; G OW1 AH0 N",
            "gettin; G IH1 T AH0 N",
            "doin; D UW1 IH0 N",
            "'em; AH0 M",
            "em; AH0 M",
            "'cause; K AH0 Z",
            "cause; K AA1 Z|K AO1 Z",
            // 其他
            "cabin; K AE1 B AH0 N",
            "Dr.; D AA1 K T ER0|D R AY1 V",
            "dr; D AA1 K T ER0|D R AY1 V",
            "♪ love ♪; L AH1 V",
    })
    void singlePart(String text, String arpabet) {
        assertThat(texts(text)).containsExactlyElementsOf(
                Arrays.stream(arpabet.split("\\|")).map(ArpabetToKk::convert).toList());
    }

    /** 兩段以上時每段取第一種念法（這裡以 {@code |} 分開各段），以空白連接成一個標音。 */
    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource(delimiter = ';', quoteCharacter = '"', value = {
            "Dr. Smith; D AA1 K T ER0|S M IH1 TH",
            "rock 'n' roll; R AA1 K|AH0 N|R OW1 L",
            "rock ’n’ roll; R AA1 K|AH0 N|R OW1 L",
            "get 'em; G EH1 T|AH0 M",
            "'cause it; K AH0 Z|IH1 T",
            "the U.S., today; DH AH0|Y UW2 EH1 S|T AH0 D EY1",
            "♪ love it ♪; L AH1 V|IH1 T",
    })
    void severalParts(String text, String arpabet) {
        String expected = String.join(" ",
                Arrays.stream(arpabet.split("\\|")).map(ArpabetToKk::convert).toList());
        assertThat(texts(text)).containsExactly(expected);
    }

    /** 其他符號不是標點，查不到就沒有標音；CMUdict 沒有收錄的縮寫與只有標點的內容也沒有。 */
    @ParameterizedTest
    @ValueSource(strings = {"salt & pepper", "rock & roll", "C++", "50%", "p.s", "P.S.", "i.e.", "♪ ... ♪"})
    void noTranscription(String text) {
        assertThat(find(text)).isEmpty();
    }

    @Test
    void correctedReadingsAreNotLabelled() {
        assertThat(find("Dr.").orElseThrow().getReadings())
                .allSatisfy(reading -> assertThat(reading.getLabel()).isEmpty());
    }

    @Test
    void wordInBothListsIsRejected() {
        assertThatThrownBy(() -> KkTranscriptionSource.entries("read R IY1 D\n", "read\tpast\tR EH1 D\n",
                "read\tR IY1 D\n")).isInstanceOf(IllegalStateException.class).hasMessageContaining("read");
    }

    private static List<String> texts(String text) {
        return find(text).map(found -> found.getReadings().stream().map(TranscriptionReading::getText).toList())
                .orElse(List.of());
    }

    private static Optional<Transcription> find(String text) {
        return KkTranscriptionSource.find(text,
                word -> entries.getOrDefault(MatchKey.of(word).value(), List.of()));
    }

    private static String read(String file) {
        try {
            return Files.readString(Path.of("src/main/resources/transcription", file), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}

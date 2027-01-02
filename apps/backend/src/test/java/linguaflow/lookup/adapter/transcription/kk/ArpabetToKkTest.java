package linguaflow.lookup.adapter.transcription.kk;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/** ARPAbet 轉 KK 的每條規則（20261230-233556/R-01）。 */
class ArpabetToKkTest {

    @ParameterizedTest(name = "母音：{0} → {1}")
    @CsvSource({"AA1, ɑ", "AE1, æ", "AH1, ʌ", "AH0, ə", "AO1, ɔ", "AW1, aʊ", "AY1, aɪ", "EH1, ɛ", "ER1, ɝ",
            "ER0, ɚ", "EY1, e", "IH1, ɪ", "IY1, i", "IY0, i", "OW1, o", "OY1, ɔɪ", "UH1, ʊ", "UW1, u"})
    void vowels(String arpabet, String kk) {
        assertConverted(arpabet, kk);
    }

    @ParameterizedTest(name = "子音：{0} → {1}")
    @CsvSource({"B, b", "CH, tʃ", "D, d", "DH, ð", "F, f", "G, g", "HH, h", "JH, dʒ", "K, k", "L, l", "M, m",
            "N, n", "NG, ŋ", "P, p", "R, r", "S, s", "SH, ʃ", "T, t", "TH, θ", "V, v", "W, w", "Y, j", "Z, z",
            "ZH, ʒ"})
    void consonants(String arpabet, String kk) {
        assertConverted(arpabet + " AA1", kk + "ɑ");
    }

    @ParameterizedTest(name = "單字：{0} → {1}")
    @CsvSource({
            // 多音節字中無重音的 IY
            "HH AE1 P IY0, ˋhæpɪ",
            // 有重音與無重音的 AH、ER
            "AH0 B AH1 V, əˋbʌv",
            "P ER0 Z EH1 N T, pɚˋzɛnt",
            // 只有一個音節的字不標重音
            "HH OW1 M, hom",
            "R EH1 D, rɛd"})
    void words(String arpabet, String kk) {
        assertConverted(arpabet, kk);
    }

    @ParameterizedTest(name = "成節的 L：{0} → {1}")
    @CsvSource({
            "AE1 P AH0 L, ˋæpḷ",
            "AE1 P AH0 L Z, ˋæpḷz",
            "T EY1 B AH0 L D, ˋtebḷd",
            // L 後面不是字尾、Z 或 D
            "HH EH1 L P AH0 L S, ˋhɛlpəls",
            // 前面是 R、W、Y、L、HH、NG
            "B AE1 R AH0 L, ˋbærəl",
            "T AW1 AH0 L, ˋtaʊəl",
            "AY1 W AH0 L, ˋaɪwəl",
            "V AE1 L Y AH0 L, ˋvæljəl",
            "AE1 NG AH0 L, ˋæŋəl",
            "EY1 HH AH0 L, ˋehəl",
            // 單音節字不寫成成節子音
            "P AH0 L, pəl"})
    void syllabicL(String arpabet, String kk) {
        assertConverted(arpabet, kk);
    }

    @ParameterizedTest(name = "成節的 N：{0} → {1}")
    @CsvSource({
            "L IH1 S AH0 N, ˋlɪsṇ",
            "S IY1 Z AH0 N Z, ˋsizṇz",
            "K AA1 T AH0 N, ˋkɑtṇ",
            "S AH1 D AH0 N, ˋsʌdṇ",
            "P R EH1 Z AH0 N T, ˋprɛzṇt",
            "S T UW1 D AH0 N T S, ˋstudṇts",
            // D 前面有 N
            "L AH1 N D AH0 N, ˋlʌndən",
            // 前面不是 S、Z、T、D
            "OW1 P AH0 N, ˋopən",
            // N 後面不是字尾、Z、T、S、D
            "S AH0 N AY1, səˋnaɪ",
            "K AA1 T AH0 N IY0, ˋkɑtənɪ"})
    void syllabicN(String arpabet, String kk) {
        assertConverted(arpabet, kk);
    }

    @ParameterizedTest(name = "重音位置：{0} → {1}")
    @CsvSource({
            // 重音記號放在音節開頭，開頭取英文允許的最長子音組合
            "R IH0 K AO1 R D, rɪˋkɔrd",
            "P R IY0 Z EH1 N T, prɪˋzɛnt",
            "AH0 P L AY1, əˋplaɪ",
            "IH0 K S T R IY1 M, ɪkˋstrim",
            "IH0 N G EY1 JH, ɪnˋgedʒ",
            "K AH0 M P Y UW1 T, kəmˋpjut",
            "AH0 NG Z AY1 AH0 T IY0, əŋˋzaɪətɪ",
            // 次重音
            "EH1 N IY0 W EY2, ˋɛnɪˏwe",
            // 緊接在主重音前一個音節的次重音不標
            "IH2 M P AO1 R T AH0 N T, ɪmˋpɔrtṇt"})
    void stress(String arpabet, String kk) {
        assertConverted(arpabet, kk);
    }

    private static void assertConverted(String arpabet, String kk) {
        assertThat(ArpabetToKk.convert(arpabet)).isEqualTo(kk);
    }
}

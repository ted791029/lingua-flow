package linguaflow.lookup.adapter.tokenizer.kuromoji;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.atilika.kuromoji.ipadic.Token;
import com.atilika.kuromoji.ipadic.Tokenizer;

import linguaflow.lookup.application.port.JapaneseTokenizer;

/** 以 kuromoji-ipadic 取得日文第一個自立語的原形（R-06）。 */
@Component
class KuromojiTokenizer implements JapaneseTokenizer {

    private static final Set<String> NOT_INDEPENDENT = Set.of("助詞", "助動詞", "記号", "フィラー", "その他", "接頭詞");
    private static final Set<String> NOT_INDEPENDENT_DETAIL = Set.of("非自立", "接尾");

    private final Tokenizer tokenizer = new Tokenizer();

    @Override
    public Optional<String> readingOf(String text) {
        StringBuilder reading = new StringBuilder();
        for (Token token : tokenizer.tokenize(text)) {
            String katakana = token.getReading();
            if (katakana == null || "*".equals(katakana)) {
                return Optional.empty();
            }
            reading.append(toHiragana(katakana));
        }
        return reading.isEmpty() ? Optional.empty() : Optional.of(reading.toString());
    }

    @Override
    public List<String> tokenize(String text) {
        return tokenizer.tokenize(text).stream().map(Token::getSurface).toList();
    }

    private static String toHiragana(String katakana) {
        StringBuilder result = new StringBuilder(katakana.length());
        for (char c : katakana.toCharArray()) {
            result.append(c >= 'ァ' && c <= 'ヶ' ? (char) (c - 0x60) : c);
        }
        return result.toString();
    }

    @Override
    public Optional<String> baseFormOfFirstContentWord(String text) {
        for (Token token : tokenizer.tokenize(text)) {
            if (NOT_INDEPENDENT.contains(token.getPartOfSpeechLevel1())
                    || NOT_INDEPENDENT_DETAIL.contains(token.getPartOfSpeechLevel2())) {
                continue;
            }
            String base = token.getBaseForm();
            return Optional.of(base == null || "*".equals(base) ? token.getSurface() : base);
        }
        return Optional.empty();
    }
}

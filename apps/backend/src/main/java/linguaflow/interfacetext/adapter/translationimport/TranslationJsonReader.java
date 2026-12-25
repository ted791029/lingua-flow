package linguaflow.interfacetext.adapter.translationimport;

import java.io.CharConversionException;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.JsonFactory;
import com.fasterxml.jackson.core.JsonLocation;
import com.fasterxml.jackson.core.JsonParseException;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.JsonToken;
import com.fasterxml.jackson.core.StreamReadFeature;

import linguaflow.interfacetext.domain.InterfaceText;
import linguaflow.interfacetext.domain.MessageInspector;
import linguaflow.interfacetext.domain.TranslationFile;
import linguaflow.shared.domain.Language;

/** 讀取翻譯檔：一層的 JSON 物件，鍵是代號、值是文字；重複的代號與不是文字的值都是格式錯誤。 */
@Component
class TranslationJsonReader {

    private final JsonFactory json =
            JsonFactory.builder().enable(StreamReadFeature.STRICT_DUPLICATE_DETECTION).build();
    private final MessageInspector inspector;

    TranslationJsonReader(MessageInspector inspector) {
        this.inspector = inspector;
    }

    /** 讀取翻譯檔；格式錯誤或不是 UTF-8 時回傳帶有錯誤與位置的 {@link TranslationFile#malformed}。 */
    TranslationFile read(Language language, InputStream source) throws IOException {
        try {
            return new TranslationFile(language, texts(language, source));
        } catch (JsonProcessingException e) {
            return TranslationFile.malformed(language, describe(e));
        } catch (CharConversionException e) {
            return TranslationFile.malformed(language, "檔案的文字編碼不是 UTF-8");
        }
    }

    private static String describe(JsonProcessingException e) {
        JsonLocation location = e.getLocation();
        String position = location == null ? "" : "第 " + location.getLineNr() + " 行第 " + location.getColumnNr() + " 欄：";
        return position + "JSON 格式錯誤（" + e.getOriginalMessage() + "）";
    }

    private List<InterfaceText> texts(Language language, InputStream source) throws IOException {
        List<InterfaceText> texts = new ArrayList<>();
        try (JsonParser parser = json.createParser(source)) {
            expect(parser, parser.nextToken(), JsonToken.START_OBJECT, "內容必須是一個物件");
            while (parser.nextToken() != JsonToken.END_OBJECT) {
                String code = parser.currentName();
                expect(parser, parser.nextToken(), JsonToken.VALUE_STRING, "每個代號的值必須是文字");
                texts.add(new InterfaceText(language, code, parser.getText(), inspector));
            }
            if (parser.nextToken() != null) {
                throw new JsonParseException(parser, "物件之後不能有其他內容", parser.currentTokenLocation());
            }
        }
        return texts;
    }

    private static void expect(JsonParser parser, JsonToken actual, JsonToken expected, String problem)
            throws JsonParseException {
        if (actual != expected) {
            throw new JsonParseException(parser, problem, parser.currentTokenLocation());
        }
    }
}

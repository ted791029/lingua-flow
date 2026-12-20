package linguaflow.shared.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class LanguageTest {

    @Test
    void 同一種語言的其他代碼歸為同一個() {
        assertEquals("he", Language.of("iw").primary());
        assertEquals("id", Language.of("in").primary());
        assertEquals("no", Language.of("nb").primary());
        assertEquals("no", Language.of("nn-NO").primary());
        assertTrue(Language.of("iw").isSameAs(Language.of("he")));
    }

    @Test
    void 地區與文字不同的同一語言歸為同一個() {
        assertEquals("en", Language.of("en-US").primary());
        assertEquals("zh", Language.of("zh-Hant").primary());
        assertFalse(Language.of("da").isSameAs(Language.of("no")));
    }
}

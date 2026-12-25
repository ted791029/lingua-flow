package linguaflow.interfacetext.domain;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

import linguaflow.shared.domain.Language;

/** 決定介面語言並補好缺字的介面文字：依尋找順序分層，同一個代號只在一層出現。 */
public final class InterfaceTexts {

    private final Language interfaceLanguage;
    private final List<InterfaceTranslation> layers;

    InterfaceTexts(Language interfaceLanguage, List<InterfaceTranslation> layers) {
        this.interfaceLanguage = Objects.requireNonNull(interfaceLanguage, "interfaceLanguage");
        this.layers = List.copyOf(layers);
    }

    public Language interfaceLanguage() {
        return interfaceLanguage;
    }

    /** 各層文字，依序為介面語言、補上的英文、補上的繁體中文；沒有文字的層不在其中。 */
    public List<InterfaceTranslation> layers() {
        return layers;
    }

    /** 這個代號要顯示的文字；每一層都沒有時為空。 */
    public Optional<InterfaceText> textOf(String code) {
        return layers.stream().map(layer -> layer.textOf(code)).flatMap(Optional::stream).findFirst();
    }
}

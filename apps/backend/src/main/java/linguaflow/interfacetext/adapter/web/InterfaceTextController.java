package linguaflow.interfacetext.adapter.web;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.interfacetext.application.GetInterfaceTexts;
import linguaflow.interfacetext.domain.InterfaceTexts;
import linguaflow.interfacetext.domain.InterfaceTranslation;

@RestController
@RequestMapping("/api/interface-texts")
class InterfaceTextController {

    record LayerResponse(String language, Map<String, String> texts) {
    }

    record InterfaceTextsResponse(String interfaceLanguage, List<LayerResponse> layers) {
    }

    private final GetInterfaceTexts getInterfaceTexts;

    InterfaceTextController(GetInterfaceTexts getInterfaceTexts) {
        this.getInterfaceTexts = getInterfaceTexts;
    }

    @GetMapping
    InterfaceTextsResponse get() {
        InterfaceTexts texts = getInterfaceTexts.execute();
        return new InterfaceTextsResponse(texts.interfaceLanguage().tag(),
                texts.layers().stream().map(InterfaceTextController::layer).toList());
    }

    private static LayerResponse layer(InterfaceTranslation translation) {
        Map<String, String> texts = new LinkedHashMap<>();
        translation.texts().forEach(text -> texts.put(text.getCode(), text.getContent()));
        return new LayerResponse(translation.getLanguage().tag(), texts);
    }
}

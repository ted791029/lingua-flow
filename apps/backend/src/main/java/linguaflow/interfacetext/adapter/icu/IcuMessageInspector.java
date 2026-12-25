package linguaflow.interfacetext.adapter.icu;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.ibm.icu.text.MessagePattern;

import linguaflow.interfacetext.domain.MessageInspector;
import linguaflow.interfacetext.domain.Placeholders;

/**
 * 以 ICU4J 解析介面文字。產品只使用 {@code {名稱}} 與 {@code plural}（R-01），其他種類前端不套用，視為格式不正確。
 */
@Component
class IcuMessageInspector implements MessageInspector {

    @Override
    public Optional<Placeholders> placeholdersOf(String content) {
        MessagePattern pattern;
        try {
            pattern = new MessagePattern(content);
        } catch (IllegalArgumentException | IndexOutOfBoundsException e) {
            return Optional.empty();
        }
        Set<String> names = new HashSet<>();
        Set<String> plurals = new HashSet<>();
        for (int i = 0; i < pattern.countParts(); i++) {
            MessagePattern.Part part = pattern.getPart(i);
            if (part.getType() != MessagePattern.Part.Type.ARG_START) {
                continue;
            }
            String name = pattern.getSubstring(pattern.getPart(i + 1));
            names.add(name);
            switch (part.getArgType()) {
                case NONE -> {
                }
                case PLURAL -> plurals.add(name);
                default -> {
                    return Optional.empty();
                }
            }
        }
        return Optional.of(new Placeholders(names, plurals));
    }
}

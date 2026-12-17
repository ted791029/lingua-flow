package linguaflow.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import linguaflow.lookup.application.AiExplanationFailedException;
import linguaflow.settings.application.LanguageConflictException;
import linguaflow.vocabulary.application.BlankTranslationException;
import linguaflow.vocabulary.application.EntryNotFoundException;
import linguaflow.vocabulary.application.NotLearningLanguageException;

/** 所有 API 共用的錯誤回應（Error.yaml）：code 供呼叫方分辨，message 為繁體中文。 */
@RestControllerAdvice
class ApiExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(ApiExceptionHandler.class);

    record ErrorResponse(String code, String message) {
    }

    @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class,
            MissingServletRequestParameterException.class,
            org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorResponse> invalidRequest(Exception e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("invalid_request", "送出的內容不正確。請重新整理頁面後再試一次。"));
    }

    @ExceptionHandler(LanguageConflictException.class)
    ResponseEntity<ErrorResponse> languageConflict(LanguageConflictException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("language_conflict", "學習語言不能與母語相同。請選擇其他語言。"));
    }

    @ExceptionHandler(BlankTranslationException.class)
    ResponseEntity<ErrorResponse> blankTranslation(BlankTranslationException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("blank_translation", "翻譯不能是空白。請輸入翻譯。"));
    }

    @ExceptionHandler(NotLearningLanguageException.class)
    ResponseEntity<ErrorResponse> notLearningLanguage(NotLearningLanguageException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("not_learning_language", "這個語言不是目前的學習語言。請先到網站選擇學習語言。"));
    }

    @ExceptionHandler(EntryNotFoundException.class)
    ResponseEntity<ErrorResponse> entryNotFound(EntryNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("entry_not_found", "這筆單字已不在單字庫。請重新整理頁面。"));
    }

    @ExceptionHandler(AiExplanationFailedException.class)
    ResponseEntity<ErrorResponse> aiExplanationFailed(AiExplanationFailedException e) {
        LOG.warn("AI 解釋失敗：{}", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(new ErrorResponse("ai_explanation_failed", "AI 暫時無法解釋。請稍後再試一次。"));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> internalError(Exception e) {
        LOG.error("未預期的錯誤", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("internal_error", "LinguaFlow 服務發生錯誤。請稍後再試一次。"));
    }
}

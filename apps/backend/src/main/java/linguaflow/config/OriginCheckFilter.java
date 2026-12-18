package linguaflow.config;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * 只接受本機網站與插件的請求（R-16、NFR-010）：{@code Host} 的主機必須是 127.0.0.1 或 localhost；
 * 帶 {@code Origin} 時必須是與 {@code Host} 相同的 http 來源（網站），或設定中的插件識別碼；否則回 403 forbidden_origin。
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class OriginCheckFilter extends OncePerRequestFilter {

    private static final Set<String> LOCAL_HOSTS = Set.of("127.0.0.1", "localhost");
    private static final String FORBIDDEN_BODY =
            "{\"code\":\"forbidden_origin\",\"message\":\"LinguaFlow 只能從這台電腦使用。\"}";

    private final String extensionOrigin;

    OriginCheckFilter(@Value("${linguaflow.extension-id}") String extensionId) {
        this.extensionOrigin = "chrome-extension://" + extensionId;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (allowed(request.getHeader("Host"), request.getHeader("Origin"))) {
            chain.doFilter(request, response);
            return;
        }
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json;charset=UTF-8");
        response.getOutputStream().write(FORBIDDEN_BODY.getBytes(StandardCharsets.UTF_8));
    }

    private boolean allowed(String host, String origin) {
        if (host == null || !LOCAL_HOSTS.contains(hostName(host))) {
            return false;
        }
        if (origin == null) {
            return true;
        }
        return origin.equals(extensionOrigin) || origin.equalsIgnoreCase("http://" + host);
    }

    private static String hostName(String host) {
        try {
            String name = URI.create("http://" + host).getHost();
            return name == null ? "" : name.toLowerCase();
        } catch (IllegalArgumentException e) {
            return "";
        }
    }
}

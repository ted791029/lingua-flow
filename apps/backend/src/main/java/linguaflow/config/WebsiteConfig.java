package linguaflow.config;

import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 由本機服務提供建置後的網站（R-15）：靜態檔來自 {@code linguaflow.website-dir}，
 * 非 {@code /api}、非靜態檔的網址都轉到 {@code index.html}。
 */
@Configuration
public class WebsiteConfig implements WebMvcConfigurer {

    private static final String INDEX = "forward:/index.html";
    private static final String SITE_PATH = "(?!api$|assets$)[^.]+";

    private final String websiteLocation;

    public WebsiteConfig(@Value("${linguaflow.website-dir:../website/dist}") String websiteDir) {
        String location = Path.of(websiteDir).toAbsolutePath().normalize().toUri().toString();
        this.websiteLocation = location.endsWith("/") ? location : location + "/";
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/assets/**").addResourceLocations(websiteLocation + "assets/");
        registry.addResourceHandler("/*.*").addResourceLocations(websiteLocation);
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // 非 /api、非靜態檔的網址都交給網站的前端路由（不存在的網址由前端轉到首頁）
        registry.addViewController("/").setViewName(INDEX);
        registry.addViewController("/{path:" + SITE_PATH + "}").setViewName(INDEX);
        registry.addViewController("/{path:" + SITE_PATH + "}/**").setViewName(INDEX);
    }
}

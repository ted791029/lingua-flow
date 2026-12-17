package linguaflow.config;

import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 由本機服務提供建置後的網站（R-15）：靜態檔來自 {@code linguaflow.website-dir}，
 * 網站的路由轉到 {@code index.html}，{@code /api/**} 不受影響。
 */
@Configuration
public class WebsiteConfig implements WebMvcConfigurer {

    private static final String INDEX = "forward:/index.html";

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
        registry.addViewController("/").setViewName(INDEX);
        registry.addViewController("/settings").setViewName(INDEX);
        registry.addViewController("/vocabulary").setViewName(INDEX);
        registry.addViewController("/stats").setViewName(INDEX);
    }
}

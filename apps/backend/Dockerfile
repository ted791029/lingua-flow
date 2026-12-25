# 後端與網站的 image（20261218-234241/R-10）：建置內容是 repo 根目錄，例如
#   docker build -f apps/backend/Dockerfile .
# 三個階段：建置網站 → 建置後端 jar → 以非 root 使用者執行；Claude 的金鑰與資料庫密碼只在執行時由 .env 提供，不進入 image。

# 1. 建置網站
FROM node:24-bookworm-slim AS website
WORKDIR /build
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
# 先只複製各 workspace 的 package.json 與 lockfile，讓相依套件的安裝可以被快取；插件的 postinstall 需要原始碼，所以略過安裝腳本
COPY package.json package-lock.json ./
COPY packages/core/package.json packages/core/
COPY apps/extension/package.json apps/extension/
COPY apps/website/package.json apps/website/
COPY tests/e2e/package.json tests/e2e/
RUN npm ci --ignore-scripts
COPY tsconfig.base.json ./
COPY packages/core packages/core
COPY apps/website apps/website
RUN npm run build --workspace apps/website

# 2. 建置後端 jar
FROM maven:3.9.11-eclipse-temurin-17 AS backend
# 目錄與 repo 相同：pom.xml 以相對路徑納入 packages/core/shared 的內建翻譯檔（20261225-153802/R-02）
WORKDIR /build/apps/backend
COPY apps/backend/pom.xml .
RUN mvn -B -q dependency:go-offline
COPY packages/core/shared /build/packages/core/shared
COPY apps/backend/src src
RUN mvn -B -q -DskipTests package

# 3. 執行
FROM eclipse-temurin:17-jre
RUN groupadd --system linguaflow && useradd --system --gid linguaflow --no-create-home linguaflow
WORKDIR /app
COPY --from=backend /build/apps/backend/target/backend-*.jar app.jar
COPY --from=website /build/apps/website/dist website
# 版本識別（20261225-153802/R-04）：jar 與網站的內容改變才不同，後端啟動時據以決定要不要覆蓋內建翻譯；Spring Boot 自動讀取 ./config/
RUN mkdir config \
    && release="$(find app.jar website -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1)" \
    && printf 'linguaflow:\n  release: "%s"\n' "$release" > config/application.yml
# 容器內監聽所有介面，對外的連接埠由 docker-compose.yml 只發布在主機的 127.0.0.1
ENV SERVER_ADDRESS=0.0.0.0 \
    WEBSITE_DIR=/app/website
USER linguaflow
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

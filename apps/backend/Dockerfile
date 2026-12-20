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
WORKDIR /build
COPY apps/backend/pom.xml .
RUN mvn -B -q dependency:go-offline
COPY apps/backend/src src
RUN mvn -B -q -DskipTests package

# 3. 執行
FROM eclipse-temurin:17-jre
RUN groupadd --system linguaflow && useradd --system --gid linguaflow --no-create-home linguaflow
WORKDIR /app
COPY --from=backend /build/target/backend-*.jar app.jar
COPY --from=website /build/apps/website/dist website
# 容器內監聽所有介面，對外的連接埠由 docker-compose.yml 只發布在主機的 127.0.0.1
ENV SERVER_ADDRESS=0.0.0.0 \
    WEBSITE_DIR=/app/website
USER linguaflow
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

FROM maven:3.9.9-eclipse-temurin-21 AS deps
WORKDIR /build
COPY pom.xml .
RUN mvn -B -q org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies -DoutputDirectory=/build/lib
FROM node:22-bookworm-slim
COPY --from=deps /opt/java/openjdk /opt/java/openjdk
ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="/opt/java/openjdk/bin:${PATH}"
WORKDIR /app
COPY --from=deps /build/lib ./target/lib
COPY gateway.mjs start.mjs server.properties logback.xml ./
ENV CLEARWRITE_BIND=0.0.0.0
ENV CLEARWRITE_STATE_DIR=/app/state
RUN mkdir /app/state && chown -R node:node /app
USER node
EXPOSE 8765
CMD ["node","start.mjs"]

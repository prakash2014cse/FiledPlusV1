# ============================================================================
# Multi-stage Dockerfile for FieldPulse Spring Boot 3 Java 17 Backend
# ============================================================================

FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Compile and package application
COPY src ./src
RUN mvn clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

# Run as non-root user
RUN addgroup --system spring && adduser --system spring --ingroup spring
USER spring:spring

COPY --from=build /workspace/target/fsm-saas-backend-1.0.0-SNAPSHOT.jar app.jar

EXPOSE 8080
ENV JAVA_OPTS="-Xms512m -Xmx2048m -XX:+UseG1GC"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]

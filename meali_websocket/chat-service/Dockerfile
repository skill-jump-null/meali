# Java 21 base image
FROM eclipse-temurin:21-jre

# Set working directory
WORKDIR /app

# Copy the built jar file
COPY build/libs/*SNAPSHOT.jar app.jar

# Expose port
EXPOSE 8082

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8082/actuator/health || exit 1

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
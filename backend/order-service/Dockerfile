# Build stage
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /build

# Copy parent POM and common-src library
COPY pom.xml .
COPY common-src ./common-src

# Install parent POM and common-src library into local repository
RUN mvn -B -N install && mvn -B -f common-src/pom.xml install -DskipTests

# Copy order-service source
COPY order-service/pom.xml ./order-service/
COPY order-service/src ./order-service/src

# Package order-service
RUN mvn -B -f order-service/pom.xml clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /build/order-service/target/*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]

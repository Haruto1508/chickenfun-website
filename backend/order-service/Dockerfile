FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY pom.xml ../pom.xml
COPY order-service/pom.xml .
COPY order-service/src ./src

# Build stage
RUN apk add --no-cache maven
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]

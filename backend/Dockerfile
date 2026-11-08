# Stage 1: build the jar with the full JDK
FROM docker.io/library/eclipse-temurin:25-jdk AS build
WORKDIR /app

# Copy only the build definition first, so the dependency download is cached
# and only re-runs when pom.xml changes, not on every code change.
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN ./mvnw -B -q dependency:go-offline

COPY src/ src/
# Tests need Docker (Testcontainers), which isn't available inside an image build.
# Run them with ./mvnw test instead.
RUN ./mvnw -B -q package -DskipTests

# Stage 2: run it on the smaller JRE image, without the build tools and source
FROM docker.io/library/eclipse-temurin:25-jre
RUN useradd --system --no-create-home app
WORKDIR /app
COPY --from=build /app/target/ademflix-*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]

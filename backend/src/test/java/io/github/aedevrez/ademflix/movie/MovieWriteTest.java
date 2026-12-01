package io.github.aedevrez.ademflix.movie;

import static org.assertj.core.api.Assertions.assertThat;

import io.github.aedevrez.ademflix.TestcontainersConfiguration;
import java.time.Year;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.annotation.Transactional;

// Tests that change data. @Transactional rolls each test back, so the seed data stays as it was
// for the other test classes. (MockMvc runs the request in the test's own thread, so it shares that transaction.)
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class MovieWriteTest {

    static final String COMEDY = "01a20ada-3c00-7000-8000-000000000003";
    static final String DRAMA = "01a20ada-3c00-7000-8000-000000000005";
    static final String NOSFERATU = "01a20ada-2c02-7125-8003-a5f0c9e1d7b6";
    static final String UNKNOWN = "01a20ada-2c00-7000-8000-000000000000";

    @Autowired
    MockMvcTester mvc;

    @Test
    void createReturns201WithLocationAndTheNewMovie() {
        var result = assertThat(post("""
                {"title": "  New Film  ", "releaseYear": 1930, "runtimeMinutes": 80,
                 "description": "A test film.", "descriptionSourceUrl": null,
                 "genreIds": ["%s", "%s"]}
                """.formatted(DRAMA, COMEDY)));

        result.hasStatus(201).headers().hasHeaderSatisfying("Location",
                values -> assertThat(values.getFirst()).startsWith("/api/movies/"));
        var body = result.bodyJson();
        body.extractingPath("$.title").isEqualTo("New Film"); // trimmed
        body.extractingPath("$.descriptionSourceUrl").isNull();
        body.extractingPath("$.genres[*].name").isEqualTo(List.of("Comedy", "Drama"));
    }

    @Test
    void invalidFieldsReturn400WithAnErrorPerField() {
        var errors = assertThat(post("""
                {"title": " ", "releaseYear": 1700, "runtimeMinutes": 0,
                 "description": "", "descriptionSourceUrl": "http://example.com", "genreIds": null}
                """))
                .hasStatus(400)
                .hasContentType("application/problem+json")
                .bodyJson()
                .extractingPath("$.errors")
                .asMap();

        errors.containsOnlyKeys("title", "releaseYear", "runtimeMinutes", "description", "descriptionSourceUrl", "genreIds");
        errors.containsEntry("descriptionSourceUrl", "must be an English Wikipedia article URL");
    }

    @Test
    void yearAfterNextYearIsRejected() {
        int tooLate = Year.now().getValue() + 2;
        assertThat(post(validBody("Future Film", tooLate)))
                .hasStatus(400)
                .bodyJson()
                .extractingPath("$.errors.releaseYear")
                .isEqualTo("must not be later than next year");
    }

    @Test
    void sameTitleAndYearAsAnExistingMovieReturns409() {
        assertThat(post(validBody("Nosferatu", 1922)))
                .hasStatus(409)
                .bodyJson()
                .extractingPath("$.detail")
                .isEqualTo("A movie with this title and year already exists");
    }

    @Test
    void sameTitleInAnotherYearIsAllowed() {
        assertThat(post(validBody("Nosferatu", 1979))).hasStatus(201);
    }

    @Test
    void unknownGenreReturns400() {
        assertThat(post("""
                {"title": "Film", "releaseYear": 1930, "description": "Text.",
                 "genreIds": ["01a20ada-3c00-7000-8000-0000000000ff"]}
                """))
                .hasStatus(400)
                .bodyJson()
                .extractingPath("$.detail")
                .isEqualTo("Unknown genre id");
    }

    @Test
    void updateReplacesAllFieldsAndGenres() {
        var body = assertThat(put(NOSFERATU, """
                {"title": "Nosferatu", "releaseYear": 1922, "runtimeMinutes": null,
                 "description": "Rewritten by hand.", "descriptionSourceUrl": null, "genreIds": ["%s"]}
                """.formatted(COMEDY)))
                .hasStatusOk() // keeping its own title and year is not a duplicate
                .bodyJson();

        body.extractingPath("$.description").isEqualTo("Rewritten by hand.");
        body.extractingPath("$.runtimeMinutes").isNull();
        body.extractingPath("$.descriptionSourceUrl").isNull();
        body.extractingPath("$.genres[*].name").isEqualTo(List.of("Comedy"));
    }

    @Test
    void updateToAnotherMoviesTitleAndYearReturns409() {
        assertThat(put(NOSFERATU, validBody("Metropolis", 1927))).hasStatus(409);
    }

    @Test
    void updateWithInvalidFieldsReturns400() {
        assertThat(put(NOSFERATU, validBody("", 1922)))
                .hasStatus(400)
                .bodyJson()
                .extractingPath("$.errors.title")
                .isEqualTo("must not be blank");
    }

    @Test
    void updateOfUnknownMovieReturns404() {
        assertThat(put(UNKNOWN, validBody("Film", 1930))).hasStatus(404);
    }

    @Test
    void deleteReturns204AndTheMovieIsGone() {
        assertThat(mvc.delete().uri("/api/movies/" + NOSFERATU)).hasStatus(204);
        assertThat(mvc.get().uri("/api/movies/" + NOSFERATU)).hasStatus(404);
    }

    @Test
    void deleteOfUnknownMovieReturns404() {
        assertThat(mvc.delete().uri("/api/movies/" + UNKNOWN)).hasStatus(404);
    }

    private MockMvcTester.MockMvcRequestBuilder put(String id, String json) {
        return mvc.put().uri("/api/movies/" + id).contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private MockMvcTester.MockMvcRequestBuilder post(String json) {
        return mvc.post().uri("/api/movies").contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private static String validBody(String title, int year) {
        return """
                {"title": "%s", "releaseYear": %d, "description": "Text.", "genreIds": []}
                """.formatted(title, year);
    }
}

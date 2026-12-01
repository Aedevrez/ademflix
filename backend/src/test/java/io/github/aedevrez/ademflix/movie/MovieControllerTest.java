package io.github.aedevrez.ademflix.movie;

import static org.assertj.core.api.Assertions.assertThat;

import io.github.aedevrez.ademflix.TestcontainersConfiguration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

// Runs against the seed data from V2__seed_movies.sql.
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class MovieControllerTest {

    @Autowired
    MockMvcTester mvc;

    @Test
    void listReturnsAllSeededMoviesSortedByTitle() {
        var response = assertThat(mvc.get().uri("/api/movies")).hasStatusOk().bodyJson();

        response.extractingPath("$.length()").isEqualTo(10);
        response.extractingPath("$[0].title").isEqualTo("Charade");
        response.extractingPath("$[9].title").isEqualTo("The Phantom of the Opera");
    }

    @Test
    void listItemsContainOnlySummaryFields() {
        assertThat(mvc.get().uri("/api/movies"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$[0]")
                .asMap()
                .containsOnlyKeys("id", "title", "releaseYear", "posterUrl", "genres")
                .containsEntry("id", "01a20ada-2c08-712b-8003-a5f0c9e1d7bc")
                .containsEntry("releaseYear", 1963);
    }

    @Test
    void detailReturnsAllFieldsOfOneMovie() {
        var response = assertThat(mvc.get().uri("/api/movies/01a20ada-2c08-712b-8003-a5f0c9e1d7bc"))
                .hasStatusOk()
                .bodyJson();

        response.extractingPath("$.title").isEqualTo("Charade");
        response.extractingPath("$.releaseYear").isEqualTo(1963);
        response.extractingPath("$.runtimeMinutes").isEqualTo(113);
        response.extractingPath("$.descriptionSourceUrl").isEqualTo("https://en.wikipedia.org/wiki/Charade_(1963_film)");
        response.extractingPath("$.description").asString().isNotBlank();
        response.extractingPath("$.genres[*].name").isEqualTo(List.of("Mystery", "Romance", "Thriller"));
    }

    @Test
    void listIncludesEachMoviesGenres() {
        assertThat(mvc.get().uri("/api/movies"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$[0].genres[0]")
                .asMap()
                .containsEntry("id", "01a20ada-3c00-7000-8000-000000000008")
                .containsEntry("name", "Mystery");
    }

    @Test
    void genreListReturnsAllGenresSortedByName() {
        var response = assertThat(mvc.get().uri("/api/genres")).hasStatusOk().bodyJson();

        response.extractingPath("$.length()").isEqualTo(12);
        response.extractingPath("$[0].name").isEqualTo("Action");
        response.extractingPath("$[11].name").isEqualTo("Western");
    }

    @Test
    void unknownIdReturns404ProblemDetails() {
        assertThat(mvc.get().uri("/api/movies/01a20ada-2c00-7000-8000-000000000000"))
                .hasStatus(404)
                .hasContentType("application/problem+json")
                .bodyJson()
                .extractingPath("$.detail")
                .isEqualTo("Movie not found");
    }

    @Test
    void malformedIdReturns400ProblemDetails() {
        assertThat(mvc.get().uri("/api/movies/not-a-uuid"))
                .hasStatus(400)
                .hasContentType("application/problem+json");
    }
}

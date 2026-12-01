package io.github.aedevrez.ademflix.movie;

import static org.assertj.core.api.Assertions.assertThat;

import io.github.aedevrez.ademflix.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

// Starting the app here also proves the Flyway migrations ran and Hibernate accepted the schema.
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@Transactional // each test's changes are rolled back afterwards
class MovieRepositoryTest {

    static final UUID NOSFERATU = UUID.fromString("01a20ada-2c02-7125-8003-a5f0c9e1d7b6");
    static final UUID COMEDY = UUID.fromString("01a20ada-3c00-7000-8000-000000000003");
    static final UUID DRAMA = UUID.fromString("01a20ada-3c00-7000-8000-000000000005");

    @Autowired
    MovieRepository movies;

    @Autowired
    GenreRepository genres;

    @Autowired
    EntityManager entityManager;

    @Test
    void savedMovieGetsAVersion7IdAndCanBeReadBackWithItsGenres() {
        Set<Genre> comedyAndDrama = Set.of(genres.getReferenceById(COMEDY), genres.getReferenceById(DRAMA));
        Movie saved = movies.saveAndFlush(new Movie("Test Film", 1920, 75, "A test.", null, comedyAndDrama));
        entityManager.clear(); // forget the cached object, so findById really reads the rows from MySQL

        assertThat(saved.getId().version()).isEqualTo(7);
        assertThat(movies.findById(saved.getId())).hasValueSatisfying(found -> {
            assertThat(found.getTitle()).isEqualTo("Test Film");
            assertThat(found.getDescriptionSourceUrl()).isNull();
            assertThat(found.getGenres()).extracting(Genre::getName).containsExactlyInAnyOrder("Comedy", "Drama");
        });
    }

    @Test
    void seedMoviesAreTaggedWithGenres() {
        assertThat(genres.count()).isEqualTo(12);
        assertThat(movies.findById(NOSFERATU)).hasValueSatisfying(nosferatu ->
                assertThat(nosferatu.getGenres()).extracting(Genre::getName).containsExactlyInAnyOrder("Horror", "Fantasy"));
    }
}

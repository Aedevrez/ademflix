package io.github.aedevrez.ademflix.movie;

import static org.assertj.core.api.Assertions.assertThat;

import io.github.aedevrez.ademflix.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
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

    @Autowired
    MovieRepository movies;

    @Autowired
    EntityManager entityManager;

    @Test
    void savedMovieGetsAVersion7IdAndCanBeReadBack() {
        Movie saved = movies.saveAndFlush(new Movie("Test Film", 1920, 75, "A test.", "https://example.org"));
        entityManager.clear(); // forget the cached object, so findById really reads the row from MySQL

        assertThat(saved.getId().version()).isEqualTo(7);
        assertThat(movies.findById(saved.getId()))
                .hasValueSatisfying(found -> assertThat(found.getTitle()).isEqualTo("Test Film"));
    }
}

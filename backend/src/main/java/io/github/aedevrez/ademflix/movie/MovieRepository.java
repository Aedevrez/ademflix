package io.github.aedevrez.ademflix.movie;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

// Spring Data writes the implementation at startup; the methods come from JpaRepository.
interface MovieRepository extends JpaRepository<Movie, UUID> {

    // Redeclared only to add @EntityGraph: load each movie's genres in the same query.
    // Without it, the list would run one extra query per movie (the "N+1 problem"), and
    // reading genres after the database session closed would throw LazyInitializationException.
    @Override
    @EntityGraph(attributePaths = "genres")
    List<Movie> findAll(Sort sort);

    @Override
    @EntityGraph(attributePaths = "genres")
    Optional<Movie> findById(UUID id);

    // A "derived query": Spring Data reads the method name and writes the SQL (SELECT ... WHERE title = ? AND release_year = ?).
    boolean existsByTitleAndReleaseYear(String title, int releaseYear);

    // Same check when editing, but a movie may of course keep its own title and year.
    boolean existsByTitleAndReleaseYearAndIdNot(String title, int releaseYear, UUID id);
}

package io.github.aedevrez.ademflix.movie;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

// Spring Data writes the implementation at startup; the methods come from JpaRepository.
interface MovieRepository extends JpaRepository<Movie, UUID> {
}

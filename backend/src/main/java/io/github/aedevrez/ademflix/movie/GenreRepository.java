package io.github.aedevrez.ademflix.movie;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface GenreRepository extends JpaRepository<Genre, UUID> {
}

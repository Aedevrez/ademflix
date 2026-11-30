package io.github.aedevrez.ademflix.movie;

import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/movies")
class MovieController {

    private final MovieRepository movies;

    // Spring passes in the repository (constructor injection); no @Autowired needed with a single constructor.
    MovieController(MovieRepository movies) {
        this.movies = movies;
    }

    @GetMapping
    List<MovieSummary> list() {
        return movies.findAll(Sort.by("title")).stream()
                .map(MovieSummary::from)
                .toList();
    }

    // A malformed id never reaches this method: Spring fails to convert it to a UUID and answers 400.
    @GetMapping("/{id}")
    MovieDetails get(@PathVariable UUID id) {
        return movies.findById(id)
                .map(MovieDetails::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found"));
    }
}

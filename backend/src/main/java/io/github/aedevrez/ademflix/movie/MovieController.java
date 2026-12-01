package io.github.aedevrez.ademflix.movie;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movies")
class MovieController {

    private final MovieService movies;

    // Spring passes in the service (constructor injection); no @Autowired needed with a single constructor.
    MovieController(MovieService movies) {
        this.movies = movies;
    }

    @GetMapping
    List<MovieSummary> list() {
        return movies.list();
    }

    // A malformed id never reaches this method: Spring fails to convert it to a UUID and answers 400.
    @GetMapping("/{id}")
    MovieDetails get(@PathVariable UUID id) {
        return movies.get(id);
    }

    // @Valid runs the checks in MovieRequest first; invalid input gets a 400 and never reaches the service.
    @PostMapping
    ResponseEntity<MovieDetails> create(@Valid @RequestBody MovieRequest request) {
        MovieDetails created = movies.create(request);
        return ResponseEntity.created(URI.create("/api/movies/" + created.id())).body(created);
    }

    // PUT replaces the whole movie: the form sends every field, unchanged ones with their old values.
    @PutMapping("/{id}")
    MovieDetails update(@PathVariable UUID id, @Valid @RequestBody MovieRequest request) {
        return movies.update(id, request);
    }

    // 204 No Content: the delete worked and there is nothing left to return.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        movies.delete(id);
    }
}

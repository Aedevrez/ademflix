package io.github.aedevrez.ademflix.movie;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

// The movie module's rules live here; the controller only translates between HTTP and these methods.
@Service
@Transactional(readOnly = true) // every method runs in one transaction; write methods override this below
class MovieService {

    private static final Logger log = LoggerFactory.getLogger(MovieService.class);

    private final MovieRepository movies;
    private final GenreRepository genres;

    MovieService(MovieRepository movies, GenreRepository genres) {
        this.movies = movies;
        this.genres = genres;
    }

    List<MovieSummary> list() {
        return movies.findAll(Sort.by("title")).stream()
                .map(MovieSummary::from)
                .toList();
    }

    MovieDetails get(UUID id) {
        return MovieDetails.from(findMovie(id));
    }

    @Transactional
    MovieDetails create(MovieRequest request) {
        String title = request.title().strip();
        if (movies.existsByTitleAndReleaseYear(title, request.releaseYear())) {
            throw duplicate();
        }
        Movie movie = movies.save(new Movie(
                title,
                request.releaseYear(),
                request.runtimeMinutes(),
                request.description(),
                request.descriptionSourceUrl(),
                findGenres(request.genreIds())));
        log.info("Movie {} created", movie.getId());
        return MovieDetails.from(movie);
    }

    @Transactional
    MovieDetails update(UUID id, MovieRequest request) {
        Movie movie = findMovie(id);
        String title = request.title().strip();
        if (movies.existsByTitleAndReleaseYearAndIdNot(title, request.releaseYear(), id)) {
            throw duplicate();
        }
        movie.update(
                title,
                request.releaseYear(),
                request.runtimeMinutes(),
                request.description(),
                request.descriptionSourceUrl(),
                findGenres(request.genreIds()));
        log.info("Movie {} updated", id);
        return MovieDetails.from(movie);
    }

    @Transactional
    void delete(UUID id) {
        movies.delete(findMovie(id));
        log.info("Movie {} deleted", id);
    }

    private Movie findMovie(UUID id) {
        return movies.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found"));
    }

    private static ResponseStatusException duplicate() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "A movie with this title and year already exists");
    }

    // The form only offers real genres, so an unknown id means a broken or hand-made request.
    private Set<Genre> findGenres(Set<UUID> ids) {
        List<Genre> found = genres.findAllById(ids);
        if (found.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown genre id");
        }
        return new HashSet<>(found);
    }
}

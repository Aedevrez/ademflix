package io.github.aedevrez.ademflix.movie;

import java.util.List;
import java.util.UUID;

// What the movie list returns for each movie: only what a list item shows.
public record MovieSummary(UUID id, String title, int releaseYear, String posterUrl, List<GenreSummary> genres) {

    static MovieSummary from(Movie movie) {
        return new MovieSummary(
                movie.getId(),
                movie.getTitle(),
                movie.getReleaseYear(),
                movie.getPosterUrl(),
                GenreSummary.sortedFrom(movie.getGenres()));
    }
}

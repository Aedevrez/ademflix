package io.github.aedevrez.ademflix.movie;

import java.util.List;
import java.util.UUID;

// What a movie's detail page needs, including where its description came from (for the license credit).
public record MovieDetails(
        UUID id,
        String title,
        int releaseYear,
        Integer runtimeMinutes,
        String description,
        String descriptionSourceUrl,
        String posterUrl,
        List<GenreSummary> genres) {

    static MovieDetails from(Movie movie) {
        return new MovieDetails(
                movie.getId(),
                movie.getTitle(),
                movie.getReleaseYear(),
                movie.getRuntimeMinutes(),
                movie.getDescription(),
                movie.getDescriptionSourceUrl(),
                movie.getPosterUrl(),
                GenreSummary.sortedFrom(movie.getGenres()));
    }
}

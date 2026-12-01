package io.github.aedevrez.ademflix.movie;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;

// What the API returns for a genre, both in the genre list and inside a movie.
public record GenreSummary(UUID id, String name) {

    static GenreSummary from(Genre genre) {
        return new GenreSummary(genre.getId(), genre.getName());
    }

    // A Set has no order; sorting by name keeps the JSON (and the badges in the UI) stable.
    static List<GenreSummary> sortedFrom(Set<Genre> genres) {
        return genres.stream()
                .map(GenreSummary::from)
                .sorted(Comparator.comparing(GenreSummary::name))
                .toList();
    }
}

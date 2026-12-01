package io.github.aedevrez.ademflix.movie;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/genres")
class GenreController {

    private final GenreRepository genres;

    GenreController(GenreRepository genres) {
        this.genres = genres;
    }

    @GetMapping
    List<GenreSummary> list() {
        return genres.findAll(Sort.by("name")).stream()
                .map(GenreSummary::from)
                .toList();
    }
}

package io.github.aedevrez.ademflix.movie;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

// Package-private: only code in the movie module can see the entity. Other modules get DTO records.
@Entity
@Table(name = "movies")
class Movie {

    @Id
    @GeneratedValue
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    private UUID id;

    private String title;

    private int releaseYear;

    private Integer runtimeMinutes;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String descriptionSourceUrl;

    private String posterUrl;

    // Each row of movie_genres links one movie to one genre. Only Movie knows about the link,
    // because nothing needs to go from a genre to its movies yet.
    @ManyToMany
    @JoinTable(
            name = "movie_genres",
            joinColumns = @JoinColumn(name = "movie_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id"))
    private Set<Genre> genres = new HashSet<>();

    // JPA needs a no-argument constructor to create objects from rows.
    protected Movie() {
    }

    Movie(String title, int releaseYear, Integer runtimeMinutes, String description, String descriptionSourceUrl,
            Set<Genre> genres) {
        this.title = title;
        this.releaseYear = releaseYear;
        this.runtimeMinutes = runtimeMinutes;
        this.description = description;
        this.descriptionSourceUrl = descriptionSourceUrl;
        this.genres = new HashSet<>(genres);
    }

    // Replaces every editable field at once, so a movie is never left half-updated.
    // Hibernate notices the changes ("dirty checking") and writes them when the transaction commits.
    void update(String title, int releaseYear, Integer runtimeMinutes, String description, String descriptionSourceUrl,
            Set<Genre> genres) {
        this.title = title;
        this.releaseYear = releaseYear;
        this.runtimeMinutes = runtimeMinutes;
        this.description = description;
        this.descriptionSourceUrl = descriptionSourceUrl;
        this.genres.clear();
        this.genres.addAll(genres);
    }

    UUID getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    int getReleaseYear() {
        return releaseYear;
    }

    Integer getRuntimeMinutes() {
        return runtimeMinutes;
    }

    String getDescription() {
        return description;
    }

    String getDescriptionSourceUrl() {
        return descriptionSourceUrl;
    }

    String getPosterUrl() {
        return posterUrl;
    }

    // An unmodifiable copy, so callers can't change the genres behind the entity's back.
    Set<Genre> getGenres() {
        return Set.copyOf(genres);
    }
}

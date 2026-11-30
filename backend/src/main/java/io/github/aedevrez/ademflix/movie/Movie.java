package io.github.aedevrez.ademflix.movie;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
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

    // JPA needs a no-argument constructor to create objects from rows.
    protected Movie() {
    }

    Movie(String title, int releaseYear, Integer runtimeMinutes, String description, String descriptionSourceUrl) {
        this.title = title;
        this.releaseYear = releaseYear;
        this.runtimeMinutes = runtimeMinutes;
        this.description = description;
        this.descriptionSourceUrl = descriptionSourceUrl;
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
}

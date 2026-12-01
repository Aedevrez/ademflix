package io.github.aedevrez.ademflix.movie;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Set;
import java.util.UUID;

// The JSON body for creating or replacing a movie. Spring checks the annotations before the controller runs.
// Wrapper types (Integer, not int) so a missing value arrives as null and fails @NotNull, instead of becoming 0.
public record MovieRequest(
        @NotBlank @Size(max = 200) String title,
        @NotNull @Min(1888) @NotAfterNextYear Integer releaseYear,
        @Min(1) @Max(999) Integer runtimeMinutes,
        @NotBlank @Size(max = 5000) String description,
        // Optional; when given, it must be an English Wikipedia article, because the credit line says "Wikipedia".
        @Size(max = 500)
        @Pattern(regexp = "https://en\\.wikipedia\\.org/wiki/\\S+", message = "must be an English Wikipedia article URL")
        String descriptionSourceUrl,
        @NotNull Set<UUID> genreIds) {
}

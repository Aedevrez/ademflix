package io.github.aedevrez.ademflix.movie;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

// The genre list is fixed by migrations, so ids come from the SQL file and there are no setters.
@Entity
@Table(name = "genres")
class Genre {

    @Id
    private UUID id;

    private String name;

    protected Genre() {
    }

    UUID getId() {
        return id;
    }

    String getName() {
        return name;
    }
}

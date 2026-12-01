-- A fixed list of genres. New ones are added with a new migration.
CREATE TABLE genres (
    id   BINARY(16)  NOT NULL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Join table: one row per (movie, genre) pair. The primary key stops the same pair appearing twice.
-- Deleting a movie removes its rows here; a genre that is still in use can't be deleted.
CREATE TABLE movie_genres (
    movie_id BINARY(16) NOT NULL,
    genre_id BINARY(16) NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    CONSTRAINT fk_movie_genres_movie FOREIGN KEY (movie_id) REFERENCES movies (id) ON DELETE CASCADE,
    CONSTRAINT fk_movie_genres_genre FOREIGN KEY (genre_id) REFERENCES genres (id)
);

-- Fixed UUIDv7 values, like the seed movies, so every machine gets the same ids.
INSERT INTO genres (id, name) VALUES
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000001'), 'Action'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000002'), 'Adventure'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000003'), 'Comedy'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000004'), 'Crime'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000005'), 'Drama'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000006'), 'Fantasy'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000007'), 'Horror'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000008'), 'Mystery'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-000000000009'), 'Romance'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-00000000000a'), 'Science Fiction'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-00000000000b'), 'Thriller'),
    (UUID_TO_BIN('01a20ada-3c00-7000-8000-00000000000c'), 'Western');

-- Tag the seed movies, matched by title and genre name so the list stays readable.
INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON (m.title, g.name) IN (
    ('The Cabinet of Dr. Caligari', 'Horror'),
    ('The Cabinet of Dr. Caligari', 'Mystery'),
    ('The Kid', 'Comedy'),
    ('The Kid', 'Drama'),
    ('Nosferatu', 'Horror'),
    ('Nosferatu', 'Fantasy'),
    ('Sherlock Jr.', 'Comedy'),
    ('The Phantom of the Opera', 'Horror'),
    ('The Phantom of the Opera', 'Drama'),
    ('The General', 'Comedy'),
    ('The General', 'Action'),
    ('Metropolis', 'Science Fiction'),
    ('Metropolis', 'Drama'),
    ('His Girl Friday', 'Comedy'),
    ('His Girl Friday', 'Romance'),
    ('Charade', 'Mystery'),
    ('Charade', 'Romance'),
    ('Charade', 'Thriller'),
    ('Night of the Living Dead', 'Horror')
);

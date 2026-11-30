CREATE TABLE movies (
    id                     BINARY(16)   NOT NULL PRIMARY KEY,
    title                  VARCHAR(255) NOT NULL,
    release_year           INT          NOT NULL CHECK (release_year BETWEEN 1880 AND 2100),
    runtime_minutes        INT          NULL     CHECK (runtime_minutes > 0),
    description            TEXT         NOT NULL,
    description_source_url VARCHAR(500) NOT NULL,
    poster_url             VARCHAR(500) NULL
);

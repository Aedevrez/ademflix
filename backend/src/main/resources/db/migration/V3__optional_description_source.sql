-- A description written by hand has no source, so the source URL becomes optional.
ALTER TABLE movies MODIFY description_source_url VARCHAR(500) NULL;

-- The same title may come back as a remake, but not twice in the same year.
-- The app checks this first for a friendly 409; this key also catches two saves at the same moment.
ALTER TABLE movies ADD CONSTRAINT uq_movies_title_year UNIQUE (title, release_year);

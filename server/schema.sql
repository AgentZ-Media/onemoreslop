-- One number per day, key and language. The key comes first, so that the shares of one decision lie next to each other.
CREATE TABLE IF NOT EXISTS zahlen (
  key TEXT NOT NULL,
  day TEXT NOT NULL,
  lang TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (key, day, lang)
) WITHOUT ROWID;

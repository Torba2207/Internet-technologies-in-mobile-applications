<?php
// Opens the SQLite database. On the first run it creates the file
// and fills it from schema.sql.

const DB_DIR  = __DIR__ . '/../database';
const DB_FILE = DB_DIR . '/users.db';

function db(): PDO
{
    $isNew = !file_exists(DB_FILE);
    if ($isNew && !is_dir(DB_DIR)) {
        mkdir(DB_DIR, 0700, true);
    }

    $pdo = new PDO('sqlite:' . DB_FILE, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    if ($isNew) {
        $pdo->exec(file_get_contents(__DIR__ . '/schema.sql'));
    }

    return $pdo;
}

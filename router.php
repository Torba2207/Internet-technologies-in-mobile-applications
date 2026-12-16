<?php
// Router for the PHP built-in server: php -S localhost:8000 router.php
// The built-in server gives out any file as is, so hide the database
// and the SQL schema (the hashes in them are enough to log in).

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (preg_match('#^/database/|\.(db|sql)$#i', $path)) {
    http_response_code(403);
    exit('Forbidden');
}

return false; // let the built-in server handle everything else

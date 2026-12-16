# Internet-technologies-in-mobile-applications
repo for labs Internet technologies in mobile applications

## Lab: authentication with a variable key (nonce)

1. The page asks `backend/nonce.php` for a one-time nonce; the server keeps it in the session.
2. The browser sends `login` and `response = SHA-256( SHA-256(password) + nonce )`. The password is not sent.
3. `backend/login.php` takes the nonce out of the session (so it works once, for 120 s),
   reads the stored `SHA-256(password)` from the database, computes the same hash and compares.

Users are kept in an SQLite database, `database/users.db`, with one table `users`
(`id`, `login`, `password_hash`). The file is made from `backend/schema.sql`
on the first login request. Delete it to start over.

PHP needs the `pdo_sqlite` extension. On Arch/CachyOS: `sudo pacman -S php php-sqlite`,
then uncomment `extension=pdo_sqlite` in `/etc/php/php.ini`.

Run from the repo root (the router hides the database from the browser):

```sh
php -S localhost:8000 router.php
```

Open http://localhost:8000/ — test users: `admin` / `admin123`, `student` / `student`.

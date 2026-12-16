-- Users table. The server keeps only SHA-256(password), never the password.
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    login         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL  -- SHA-256(password), 64 hex characters
);

-- Test users:  admin / admin123,  student / student
INSERT OR IGNORE INTO users (login, password_hash) VALUES
    ('admin',   '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'),
    ('student', '264c8c381bf16c982a4e59b0dd4c6f7808c51a05f64c35db42cc78a2a72875bb');

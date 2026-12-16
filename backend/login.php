<?php
// Step 2 of the challenge-response login: the client sends
//   response = SHA-256( SHA-256(password) + nonce )
// The server computes the same value from the stored hash and the nonce it
// issued, and compares. The nonce is used only once.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const NONCE_TTL = 120; // seconds

function reply(int $status, bool $success, string $message): void
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, false, 'Method not allowed.');
}

session_start();

// Take the nonce out of the session at once, so it can't be used twice
$nonce = $_SESSION['nonce'] ?? null;
$nonceTime = $_SESSION['nonce_time'] ?? 0;
unset($_SESSION['nonce'], $_SESSION['nonce_time']);

if ($nonce === null) {
    reply(400, false, 'No nonce. Ask for a new one.');
}
if (time() - $nonceTime > NONCE_TTL) {
    reply(400, false, 'Nonce expired. Ask for a new one.');
}

$login = trim((string)($_POST['login'] ?? ''));
$response = strtolower((string)($_POST['response'] ?? ''));

if ($login === '' || $response === '') {
    reply(400, false, 'Login and response are required.');
}

require __DIR__ . '/db.php';

try {
    // Prepared statement: the login can't change the SQL
    $stmt = db()->prepare('SELECT password_hash FROM users WHERE login = ?');
    $stmt->execute([$login]);
    $user = $stmt->fetch();
} catch (PDOException $e) {
    error_log($e->getMessage());
    reply(500, false, 'Database error.');
}

// For an unknown login still do the hash, so the timing does not tell
// whether the login exists
$storedHash = $user ? $user['password_hash'] : str_repeat('0', 64);
$expected = hash('sha256', $storedHash . $nonce);

if (!$user || !hash_equals($expected, $response)) {
    reply(401, false, 'Wrong login or password.');
}

session_regenerate_id(true);
$_SESSION['user'] = $login;

reply(200, true, "Welcome, $login!");

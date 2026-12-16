<?php
// Step 1 of the challenge-response login: the server makes a one-time key
// (nonce), keeps it in the session and sends it to the client.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

session_start();

// 16 random bytes as hex (32 characters)
$nonce = bin2hex(random_bytes(16));

$_SESSION['nonce'] = $nonce;
$_SESSION['nonce_time'] = time();

echo json_encode(['nonce' => $nonce]);

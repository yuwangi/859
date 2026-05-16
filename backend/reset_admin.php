<?php
require_once __DIR__ . '/Database.php';

$db = Database::getInstance();
// Reset to '123456' as requested by user
$pass = password_hash('123456', PASSWORD_BCRYPT);

// Check if admin exists
$stmt = $db->prepare("SELECT id FROM users WHERE username = 'admin'");
$stmt->execute();
if ($stmt->fetch()) {
    $stmt = $db->prepare("UPDATE users SET password = ? WHERE username = 'admin'");
    $stmt->execute([$pass]);
    echo "Admin password updated to '123456'.\n";
} else {
    $stmt = $db->prepare("INSERT INTO users (username, password, is_admin) VALUES ('admin', ?, 1)");
    $stmt->execute([$pass]);
    echo "Admin user created with password '123456'.\n";
}

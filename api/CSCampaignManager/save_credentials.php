<?php
header("Content-Type: application/json");

$config = require __DIR__ . "/config.php";

try {
    $pdo = new PDO(
        "mysql:host={$config['db_host']};dbname={$config['db_name']};charset={$config['db_charset']}",
        $config['db_user'],
        $config['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    echo json_encode(["success" => false, "error" => "No JSON received"]);
    exit;
}

$id = $input['id'] ?? null; // If editing, this will have a value

if ($id) {
    // --- UPDATE EXISTING CREDENTIAL ---
    $stmt = $pdo->prepare("UPDATE credentials SET title=?, website=?, notes=? WHERE id=?");
    $stmt->execute([$input['title'], $input['website'], $input['notes'], $id]);

    // Delete old credential pairs first
    $pdo->prepare("DELETE FROM credential_pairs WHERE credential_id=?")->execute([$id]);

    // Insert new pairs
    $pairStmt = $pdo->prepare("INSERT INTO credential_pairs (credential_id, username, password) VALUES (?, ?, ?)");
    foreach ($input['credentials'] as $pair) {
        $pairStmt->execute([$id, $pair['username'], $pair['password']]);
    }

    echo json_encode(["success" => true, "message" => "Credential updated"]);
} else {
    // --- ADD NEW CREDENTIAL ---
    $stmt = $pdo->prepare("INSERT INTO credentials (title, website, notes, created_at) VALUES (?, ?, ?, NOW())");
    $stmt->execute([$input['title'], $input['website'], $input['notes']]);

    $credentialId = $pdo->lastInsertId();

    $pairStmt = $pdo->prepare("INSERT INTO credential_pairs (credential_id, username, password) VALUES (?, ?, ?)");
    foreach ($input['credentials'] as $pair) {
        $pairStmt->execute([$credentialId, $pair['username'], $pair['password']]);
    }

    echo json_encode(["success" => true, "message" => "Credential added"]);
}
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

// Read JSON input
$input = json_decode(file_get_contents("php://input"), true);

if (!$input) {
    echo json_encode(["success" => false, "error" => "No JSON received"]);
    exit;
}

// Insert into credentials table
$stmt = $pdo->prepare("INSERT INTO credentials (title, website, notes, created_at) VALUES (?, ?, ?, NOW())");
$stmt->execute([
    $input['title'],
    $input['website'],
    $input['notes']
]);

$credentialId = $pdo->lastInsertId();

// Insert each username/password pair
if (isset($input['credentials']) && is_array($input['credentials'])) {
    $pairStmt = $pdo->prepare("INSERT INTO credential_pairs (credential_id, username, password) VALUES (?, ?, ?)");
    foreach ($input['credentials'] as $pair) {
        $pairStmt->execute([$credentialId, $pair['username'], $pair['password']]);
    }
}

echo json_encode(["success" => true]);

<?php
$config = require __DIR__ . "/config.php";
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

// Read the incoming POST request
$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;

// Validate that an ID is provided
if ($id === null) {
    echo json_encode(['success' => false, 'message' => 'No ID provided']);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host={$config['db_host']};dbname={$config['db_name']};charset={$config['db_charset']}",
        $config['db_user'],
        $config['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Delete from credential_pairs first (if you have related rows)
    $stmtPairs = $pdo->prepare("DELETE FROM credential_pairs WHERE credential_id = ?");
    $stmtPairs->execute([$id]);

    // Delete from credentials table
    $stmt = $pdo->prepare("DELETE FROM credentials WHERE id = ?");
    $stmt->execute([$id]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Credential not found']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>

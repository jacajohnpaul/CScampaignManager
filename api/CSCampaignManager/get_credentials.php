<?php
header('Content-Type: application/json');

$config = require __DIR__ . '/config.php';

try {
    $pdo = new PDO(
        "mysql:host={$config['db_host']};dbname={$config['db_name']};charset={$config['db_charset']}",
        $config['db_user'],
        $config['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $stmt = $pdo->query("SELECT * FROM credentials");
    $credentials = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($credentials as &$cred) {
        $stmtPairs = $pdo->prepare("SELECT username, password FROM credential_pairs WHERE credential_id = ?");
        $stmtPairs->execute([$cred['id']]);
        $cred['credentials'] = $stmtPairs->fetchAll(PDO::FETCH_ASSOC);
    }
   
    echo json_encode($credentials);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}

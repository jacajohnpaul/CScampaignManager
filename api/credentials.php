<?php
require __DIR__ . '/util.php';
require __DIR__ . '/db.php';
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

$host = '127.0.0.1';
$dbname = 'campaign_manager';
$user = 'diph';
$pass = '123';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $method = $_SERVER['REQUEST_METHOD'];

    switch ($method) {
        case 'GET':
            // Fetch all credentials from DB
            $stmt = $pdo->query("SELECT * FROM credentials");
            $credentials = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($credentials);
            break;

        case 'POST':
            // Handle creating a new credential
            $data = json_decode(file_get_contents('php://input'), true);
            // Validate and insert into DB
            // ...
            echo json_encode(['status' => 'success', 'message' => 'Credential added']);
            break;

        case 'PUT':
            // Handle update credential
            // ...
            echo json_encode(['status' => 'success', 'message' => 'Credential updated']);
            break;

        case 'DELETE':
            // Handle delete credential
            // ...
            echo json_encode(['status' => 'success', 'message' => 'Credential deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error', 'details' => $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error', 'details' => $e->getMessage()]);
}




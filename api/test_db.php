<?php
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
    echo json_encode(['status' => 'success', 'message' => 'Database connected']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection error', 'details' => $e->getMessage()]);
}
<?php
// api/campaigns.php
require __DIR__ . '/util.php';
require __DIR__ . '/db.php';

cors();
$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? trim($_GET['id']) : null;

function validate($in) {
    $required = ['campaignName','companyName','productName','platform','vendorSlug','category','tfn'];
    foreach ($required as $f) {
        if (!isset($in[$f]) || trim($in[$f]) === '') {
            respond(['error' => "$f is required"], 422);
        }
    }
    // if (!filter_var($in['emailWorkmail'], FILTER_VALIDATE_EMAIL)) {
    //     respond(['error' => 'Invalid emailWorkmail'], 422);
    // }
    if (isset($in['reshipment']) && !in_array($in['reshipment'], ['yes','no',''], true)) {
        respond(['error' => 'reshipment must be yes or no'], 422);
    }
}

try {
    if ($method === 'GET') {
        if ($id) {
            $stmt = $pdo->prepare('SELECT * FROM campaigns WHERE id = ?');
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) respond(['error' => 'Not found'], 404);
            respond($row);
        } else {
            $q = isset($_GET['q']) ? '%' . strtolower($_GET['q']) . '%' : null;
            if ($q) {
                $stmt = $pdo->prepare(
                    "SELECT * FROM campaigns WHERE
                     LOWER(campaignName) LIKE ? OR LOWER(companyName) LIKE ? OR LOWER(productName) LIKE ? OR
                     LOWER(platform) LIKE ? OR LOWER(vendorSlug) LIKE ? OR LOWER(category) LIKE ? OR
                     LOWER(tfn) LIKE ? OR LOWER(emailWorkmail) LIKE ? OR LOWER(fulfillment) LIKE ? OR
                     LOWER(websiteLinks) LIKE ? OR LOWER(notes) LIKE ?
                     ORDER BY updated_at DESC"
                );
                $stmt->execute([$q,$q,$q,$q,$q,$q,$q,$q,$q,$q,$q]);
            } else {
                $stmt = $pdo->query('SELECT * FROM campaigns ORDER BY updated_at DESC');
            }
            respond($stmt->fetchAll());
        }
    } elseif ($method === 'POST') {
        $in = json_input();
        // file_put_contents("debug.log", print_r($in, true), FILE_APPEND);
        validate($in);
        $stmt = $pdo->prepare(
            "INSERT INTO campaigns
            (campaignName,companyName,productName,platform,vendorSlug,category,tfn,reshipment,fulfillment,websiteLinks,emailWorkmail,notes,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,NOW(),NOW())"
        );
        $stmt->execute([
            $in['campaignName'],$in['companyName'],$in['productName'],$in['platform'],$in['vendorSlug'],$in['category'],
            $in['tfn'],$in['reshipment'] ?? null,$in['fulfillment'] ?? null,$in['websiteLinks'] ?? null,$in['emailWorkmail'],$in['notes'] ?? null
        ]);
        $newId = $pdo->lastInsertId();
        $row = $pdo->query("SELECT * FROM campaigns WHERE id = {$newId}")->fetch();
        respond($row, 201);
    } elseif ($method === 'PUT') {
        if (!$id) respond(['error' => 'id is required'], 400);
        $in = json_input();
        validate($in);
        $stmt = $pdo->prepare(
            "UPDATE campaigns SET
             campaignName=?,companyName=?,productName=?,platform=?,vendorSlug=?,category=?,tfn=?,reshipment=?,fulfillment=?,websiteLinks=?,emailWorkmail=?,notes=?,updated_at=NOW()
             WHERE id=?"
        );
        $stmt->execute([
            $in['campaignName'],$in['companyName'],$in['productName'],$in['platform'],$in['vendorSlug'],$in['category'],
            $in['tfn'],$in['reshipment'] ?? null,$in['fulfillment'] ?? null,$in['websiteLinks'] ?? null,$in['emailWorkmail'],$in['notes'] ?? null,$id
        ]);
        $row = $pdo->prepare('SELECT * FROM campaigns WHERE id = ?');
        $row->execute([$id]);
        respond($row->fetch());
    } elseif ($method === 'DELETE') {
        if (!$id) respond(['error' => 'id is required'], 400);
        $stmt = $pdo->prepare('DELETE FROM campaigns WHERE id = ?');
        $stmt->execute([$id]);
        respond(['deleted' => true]);
    } else {
        respond(['error' => 'Method not allowed'], 405);
    }
} catch (PDOException $e) {
    respond(['error' => 'Database error', 'detail' => $e->getMessage()], 500);
}

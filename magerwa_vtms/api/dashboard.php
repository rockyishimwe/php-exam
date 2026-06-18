<?php
require_once '../includes/config.php';
require_once '../includes/auth.php';

requireAuth();

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

try {
    // Total counts
    $adminCount = $pdo->query("SELECT COUNT(*) as count FROM admins")->fetch()['count'];
    $clientCount = $pdo->query("SELECT COUNT(*) as count FROM clients")->fetch()['count'];
    $vehicleCount = $pdo->query("SELECT COUNT(*) as count FROM vehicles")->fetch()['count'];
    $assignedCount = $pdo->query("SELECT COUNT(*) as count FROM vehicles WHERE status = 'assigned'")->fetch()['count'];
    $availableCount = $pdo->query("SELECT COUNT(*) as count FROM vehicles WHERE status = 'available'")->fetch()['count'];
    
    // Recent vehicles
    $recentVehicles = $pdo->query("SELECT v.*, c.full_name as client_name FROM vehicles v LEFT JOIN clients c ON v.client_id = c.id ORDER BY v.created_at DESC LIMIT 5")->fetchAll();
    
    // Recent clients
    $recentClients = $pdo->query("SELECT * FROM clients ORDER BY created_at DESC LIMIT 5")->fetchAll();
    
    jsonResponse(true, 'Dashboard data retrieved', [
        'stats' => [
            'total_admins' => $adminCount,
            'total_clients' => $clientCount,
            'total_vehicles' => $vehicleCount,
            'assigned_vehicles' => $assignedCount,
            'available_vehicles' => $availableCount
        ],
        'recent_vehicles' => $recentVehicles,
        'recent_clients' => $recentClients
    ]);
} catch (PDOException $e) {
    jsonResponse(false, 'Failed to retrieve dashboard data', null, 500);
}
?>
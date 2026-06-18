<?php
require_once '../includes/config.php';
require_once '../includes/auth.php';

requireAuth();

// Support BOTH JSON body and form-data/URL-encoded
$input = [];
$rawInput = file_get_contents('php://input');

if (!empty($rawInput)) {
    $jsonInput = json_decode($rawInput, true);
    if (json_last_error() === JSON_ERROR_NONE) {
        $input = $jsonInput;
    } else {
        parse_str($rawInput, $input);
    }
}

$input = array_merge($_POST, $_GET, $input);

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'POST':
        $action = $input['action'] ?? '';
        
        if ($action === 'create') {
            $full_name = sanitizeInput($input['full_name'] ?? '');
            $national_id = sanitizeInput($input['national_id'] ?? '');
            $telephone = sanitizeInput($input['telephone'] ?? '');
            $address = sanitizeInput($input['address'] ?? '');
            
            if (empty($full_name) || empty($national_id) || empty($telephone) || empty($address)) {
                jsonResponse(false, 'All fields are required', null, 400);
            }
            
            if (!validateNationalId($national_id)) {
                jsonResponse(false, 'National ID must be exactly 16 digits', null, 400);
            }
            
            if (!validatePhone($telephone)) {
                jsonResponse(false, 'Telephone must be 10-15 digits', null, 400);
            }
            
            try {
                $stmt = $pdo->prepare("INSERT INTO clients (full_name, national_id, telephone, address) VALUES (?, ?, ?, ?)");
                $stmt->execute([$full_name, $national_id, $telephone, $address]);
                jsonResponse(true, 'Client registered successfully', ['client_id' => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                if ($e->getCode() == 23000) {
                    jsonResponse(false, 'National ID already exists', null, 409);
                }
                jsonResponse(false, 'Failed to register client: ' . $e->getMessage(), null, 500);
            }
        } else {
            jsonResponse(false, 'Invalid action', null, 400);
        }
        break;
        
    case 'GET':
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = max(1, min(50, intval($_GET['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;
        $search = sanitizeInput($_GET['search'] ?? '');
        
        try {
            $where = '';
            $params = [];
            if (!empty($search)) {
                $where = " WHERE full_name LIKE ? OR national_id LIKE ? OR telephone LIKE ?";
                $searchParam = "%$search%";
                $params = [$searchParam, $searchParam, $searchParam];
            }
            
            // Count total
            $countStmt = $pdo->prepare("SELECT COUNT(*) as total FROM clients" . $where);
            $countStmt->execute($params);
            $total = $countStmt->fetch()['total'];
            
            // Get paginated results - FIX: bind LIMIT and OFFSET as integers
            $sql = "SELECT * FROM clients" . $where . " ORDER BY created_at DESC LIMIT ? OFFSET ?";
            $stmt = $pdo->prepare($sql);
            
            // Bind search params as strings
            foreach ($params as $index => $param) {
                $stmt->bindValue($index + 1, $param, PDO::PARAM_STR);
            }
            
            // Bind LIMIT and OFFSET as integers (THIS IS THE FIX)
            $stmt->bindValue(count($params) + 1, (int)$limit, PDO::PARAM_INT);
            $stmt->bindValue(count($params) + 2, (int)$offset, PDO::PARAM_INT);
            
            $stmt->execute();
            $clients = $stmt->fetchAll();
            
            jsonResponse(true, 'Clients retrieved', [
                'clients' => $clients,
                'pagination' => [
                    'page' => $page,
                    'limit' => $limit,
                    'total' => $total,
                    'pages' => ceil($total / $limit)
                ]
            ]);
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to retrieve clients: ' . $e->getMessage(), null, 500);
        }
        break;
        
    case 'DELETE':
        $id = intval($_GET['id'] ?? 0);
        if ($id <= 0) {
            jsonResponse(false, 'Invalid client ID', null, 400);
        }
        
        try {
            $stmt = $pdo->prepare("DELETE FROM clients WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(true, 'Client deleted successfully');
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to delete client', null, 500);
        }
        break;
        
    default:
        jsonResponse(false, 'Method not allowed', null, 405);
}
?>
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
            $chassis_number = strtoupper(sanitizeInput($input['chassis_number'] ?? ''));
            $manufacture_company = sanitizeInput($input['manufacture_company'] ?? '');
            $manufacture_year = intval($input['manufacture_year'] ?? 0);
            $price = floatval($input['price'] ?? 0);
            $model_name = sanitizeInput($input['model_name'] ?? '');
            
            if (empty($chassis_number) || empty($manufacture_company) || $manufacture_year <= 0 || $price <= 0 || empty($model_name)) {
                jsonResponse(false, 'All fields are required and must be valid', null, 400);
            }
            
            if ($manufacture_year < 1900 || $manufacture_year > date('Y') + 1) {
                jsonResponse(false, 'Invalid manufacture year', null, 400);
            }
            
            try {
                $stmt = $pdo->prepare("INSERT INTO vehicles (chassis_number, manufacture_company, manufacture_year, price, model_name) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$chassis_number, $manufacture_company, $manufacture_year, $price, $model_name]);
                jsonResponse(true, 'Vehicle registered successfully', ['vehicle_id' => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                if ($e->getCode() == 23000) {
                    jsonResponse(false, 'Chassis number already exists', null, 409);
                }
                jsonResponse(false, 'Failed to register vehicle: ' . $e->getMessage(), null, 500);
            }
            
        } elseif ($action === 'link') {
            $vehicle_id = intval($input['vehicle_id'] ?? 0);
            $client_id = intval($input['client_id'] ?? 0);
            $plate_number = strtoupper(sanitizeInput($input['plate_number'] ?? ''));
            
            if ($vehicle_id <= 0 || $client_id <= 0 || empty($plate_number)) {
                jsonResponse(false, 'Vehicle ID, Client ID, and Plate Number are required', null, 400);
            }
            
            if (!preg_match('/^[A-Z0-9\s\-]{3,20}$/', $plate_number)) {
                jsonResponse(false, 'Invalid plate number format', null, 400);
            }
            
            try {
                $checkStmt = $pdo->prepare("SELECT id, status FROM vehicles WHERE id = ?");
                $checkStmt->execute([$vehicle_id]);
                $vehicle = $checkStmt->fetch();
                
                if (!$vehicle) {
                    jsonResponse(false, 'Vehicle not found', null, 404);
                }
                
                if ($vehicle['status'] === 'assigned') {
                    jsonResponse(false, 'Vehicle is already assigned to a client', null, 409);
                }
                
                $clientStmt = $pdo->prepare("SELECT id FROM clients WHERE id = ?");
                $clientStmt->execute([$client_id]);
                if (!$clientStmt->fetch()) {
                    jsonResponse(false, 'Client not found', null, 404);
                }
                
                $plateStmt = $pdo->prepare("SELECT id FROM vehicles WHERE plate_number = ? AND id != ?");
                $plateStmt->execute([$plate_number, $vehicle_id]);
                if ($plateStmt->fetch()) {
                    jsonResponse(false, 'Plate number already in use', null, 409);
                }
                
                $stmt = $pdo->prepare("UPDATE vehicles SET client_id = ?, plate_number = ?, status = 'assigned' WHERE id = ?");
                $stmt->execute([$client_id, $plate_number, $vehicle_id]);
                jsonResponse(true, 'Vehicle linked to client successfully');
            } catch (PDOException $e) {
                jsonResponse(false, 'Failed to link vehicle: ' . $e->getMessage(), null, 500);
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
        $status = sanitizeInput($_GET['status'] ?? '');
        
        try {
            $where = '';
            $params = [];
            $conditions = [];
            
            if (!empty($search)) {
                $conditions[] = "(v.chassis_number LIKE ? OR v.model_name LIKE ? OR v.manufacture_company LIKE ? OR v.plate_number LIKE ?)";
                $searchParam = "%$search%";
                $params = array_merge($params, [$searchParam, $searchParam, $searchParam, $searchParam]);
            }
            
            if (!empty($status)) {
                $conditions[] = "v.status = ?";
                $params[] = $status;
            }
            
            if (!empty($conditions)) {
                $where = " WHERE " . implode(" AND ", $conditions);
            }
            
            // Count total
            $countStmt = $pdo->prepare("SELECT COUNT(*) as total FROM vehicles v" . $where);
            $countStmt->execute($params);
            $total = $countStmt->fetch()['total'];
            
            // Get paginated results - FIX: bind LIMIT and OFFSET as integers
            $sql = "SELECT v.*, c.full_name as client_name, c.national_id as client_national_id, c.telephone as client_telephone 
                    FROM vehicles v 
                    LEFT JOIN clients c ON v.client_id = c.id" . $where . " ORDER BY v.created_at DESC LIMIT ? OFFSET ?";
            
            $stmt = $pdo->prepare($sql);
            
            // Bind search/status params as strings
            foreach ($params as $index => $param) {
                $stmt->bindValue($index + 1, $param, PDO::PARAM_STR);
            }
            
            // Bind LIMIT and OFFSET as integers (THIS IS THE FIX)
            $stmt->bindValue(count($params) + 1, (int)$limit, PDO::PARAM_INT);
            $stmt->bindValue(count($params) + 2, (int)$offset, PDO::PARAM_INT);
            
            $stmt->execute();
            $vehicles = $stmt->fetchAll();
            
            jsonResponse(true, 'Vehicles retrieved', [
                'vehicles' => $vehicles,
                'pagination' => [
                    'page' => $page,
                    'limit' => $limit,
                    'total' => $total,
                    'pages' => ceil($total / $limit)
                ]
            ]);
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to retrieve vehicles: ' . $e->getMessage(), null, 500);
        }
        break;
        
    case 'PUT':
        $id = intval($input['id'] ?? 0);
        $chassis_number = strtoupper(sanitizeInput($input['chassis_number'] ?? ''));
        $manufacture_company = sanitizeInput($input['manufacture_company'] ?? '');
        $manufacture_year = intval($input['manufacture_year'] ?? 0);
        $price = floatval($input['price'] ?? 0);
        $model_name = sanitizeInput($input['model_name'] ?? '');
        
        if ($id <= 0) {
            jsonResponse(false, 'Invalid vehicle ID', null, 400);
        }
        
        try {
            $stmt = $pdo->prepare("UPDATE vehicles SET chassis_number = ?, manufacture_company = ?, manufacture_year = ?, price = ?, model_name = ? WHERE id = ?");
            $stmt->execute([$chassis_number, $manufacture_company, $manufacture_year, $price, $model_name, $id]);
            jsonResponse(true, 'Vehicle updated successfully');
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to update vehicle: ' . $e->getMessage(), null, 500);
        }
        break;
        
    case 'DELETE':
        $id = intval($_GET['id'] ?? 0);
        if ($id <= 0) {
            jsonResponse(false, 'Invalid vehicle ID', null, 400);
        }
        
        try {
            $stmt = $pdo->prepare("DELETE FROM vehicles WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(true, 'Vehicle deleted successfully');
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to delete vehicle', null, 500);
        }
        break;
        
    default:
        jsonResponse(false, 'Method not allowed', null, 405);
}
?>
<?php
require_once '../includes/config.php';
require_once '../includes/auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'POST':
        $action = $input['action'] ?? $_POST['action'] ?? '';
        
        if ($action === 'register') {
            // Admin Registration
            $full_name = sanitizeInput($input['full_name'] ?? '');
            $email = sanitizeInput($input['email'] ?? '');
            $phone = sanitizeInput($input['phone'] ?? '');
            $national_id = sanitizeInput($input['national_id'] ?? '');
            $password = $input['password'] ?? '';
            
            // Validation
            if (empty($full_name) || empty($email) || empty($phone) || empty($national_id) || empty($password)) {
                jsonResponse(false, 'All fields are required', null, 400);
            }
            
            if (!validateEmail($email)) {
                jsonResponse(false, 'Invalid email format', null, 400);
            }
            
            if (!validatePhone($phone)) {
                jsonResponse(false, 'Phone number must be 10-15 digits', null, 400);
            }
            
            if (!validateNationalId($national_id)) {
                jsonResponse(false, 'National ID must be exactly 16 digits', null, 400);
            }
            
            if (strlen($password) < 6) {
                jsonResponse(false, 'Password must be at least 6 characters', null, 400);
            }
            
            try {
                $password_hash = password_hash($password, PASSWORD_BCRYPT);
                
                $stmt = $pdo->prepare("INSERT INTO admins (full_name, email, phone, national_id, password_hash) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$full_name, $email, $phone, $national_id, $password_hash]);
                
                jsonResponse(true, 'Admin registered successfully', ['admin_id' => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                if ($e->getCode() == 23000) {
                    jsonResponse(false, 'Email or National ID already exists', null, 409);
                }
                jsonResponse(false, 'Registration failed: ' . $e->getMessage(), null, 500);
            }
            
        } elseif ($action === 'login') {
            // Admin Login
            $email = sanitizeInput($input['email'] ?? '');
            $password = $input['password'] ?? '';
            
            if (empty($email) || empty($password)) {
                jsonResponse(false, 'Email and password are required', null, 400);
            }
            
            try {
                $stmt = $pdo->prepare("SELECT id, full_name, email, phone, national_id, password_hash FROM admins WHERE email = ?");
                $stmt->execute([$email]);
                $admin = $stmt->fetch();
                
                if ($admin && password_verify($password, $admin['password_hash'])) {
                    $_SESSION['admin_id'] = $admin['id'];
                    unset($admin['password_hash']);
                    jsonResponse(true, 'Login successful', $admin);
                } else {
                    jsonResponse(false, 'Invalid email or password', null, 401);
                }
            } catch (PDOException $e) {
                jsonResponse(false, 'Login failed', null, 500);
            }
            
        } elseif ($action === 'logout') {
            session_destroy();
            jsonResponse(true, 'Logout successful');
        }
        break;
        
    case 'GET':
        requireAuth();
        $admin = getCurrentAdmin();
        if ($admin) {
            jsonResponse(true, 'Admin data retrieved', $admin);
        } else {
            jsonResponse(false, 'Admin not found', null, 404);
        }
        break;
        
    default:
        jsonResponse(false, 'Method not allowed', null, 405);
}
?>
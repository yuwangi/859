<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: OPTIONS,GET,POST,PUT,DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'Database.php';
require_once 'Controllers/AuthController.php';
require_once 'Controllers/AdminController.php';

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = explode( '/', $uri );

// Simple Router
// URI structure: /api/{controller}/{action}
// e.g., /api/auth/login, /api/auth/register

if (!isset($uri[1]) || $uri[1] !== 'api') {
    http_response_code(404);
    echo json_encode(["message" => "Not Found"]);
    exit();
}

$controllerName = isset($uri[2]) ? $uri[2] : null;
$actionName = isset($uri[3]) ? $uri[3] : null;

$db = Database::getInstance();

try {
    if ($controllerName === 'auth') {
        $controller = new AuthController($db);
        if ($actionName === 'register') {
            $controller->register();
        } elseif ($actionName === 'login') {
            $controller->login();
        } elseif ($actionName === 'redeem') {
            $controller->redeem();
        } else {
            throw new Exception("Invalid Action");
        }
    } elseif ($controllerName === 'admin') {
        $controller = new AdminController($db);
        // Basic admin check (simplistic for this demo, usually should verify token)
        // For simplicity, we assume the frontend sends a header or we check session/token here
        // But since we are stateless, we should check JWT or similar. 
        // For this "demo", I'll pass the check to the controller methods.
        
        if ($actionName === 'login') {
            $controller->login();
        } elseif ($actionName === 'generate_codes') {
            $controller->generateCodes();
        } elseif ($actionName === 'toggle_registration') {
            $controller->toggleRegistration();
        } elseif ($actionName === 'get_settings') {
            $controller->getSettings();
        } elseif ($actionName === 'get_codes') {
            $controller->getCodes();
        } else {
            throw new Exception("Invalid Action");
        }
    } else {
        http_response_code(404);
        echo json_encode(["message" => "Endpoint Not Found"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => $e->getMessage()]);
}

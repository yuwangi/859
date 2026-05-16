<?php

class AuthController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function register() {
        $data = json_decode(file_get_contents("php://input"));
        
        // Check if registration is enabled
        $stmt = $this->db->prepare("SELECT setting_value FROM settings WHERE setting_key = 'registration_enabled'");
        $stmt->execute();
        $enabled = $stmt->fetchColumn();

        if ($enabled !== '1') {
            http_response_code(403);
            echo json_encode(["message" => "注册已关闭"]);
            return;
        }

        if (!isset($data->username) || !isset($data->password)) {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data"]);
            return;
        }

        // Check if user exists
        $stmt = $this->db->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->execute([$data->username]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(["message" => "User already exists"]);
            return;
        }

        $password_hash = password_hash($data->password, PASSWORD_BCRYPT);

        $stmt = $this->db->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
        if ($stmt->execute([$data->username, $password_hash])) {
            http_response_code(201);
            echo json_encode(["message" => "注册成功"]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to register user"]);
        }
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->username) || !isset($data->password)) {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data"]);
            return;
        }

        $stmt = $this->db->prepare("SELECT id, username, password, is_admin FROM users WHERE username = ?");
        $stmt->execute([$data->username]);
        $user = $stmt->fetch();

        if ($user && password_verify($data->password, $user['password'])) {
            // Generate a simple token (in production use JWT)
            // For this demo, we'll just return user info and a fake token
            $token = base64_encode($user['username'] . ':' . time());
            
            echo json_encode([
                "message" => "登录成功",
                "token" => $token,
                "user" => [
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "is_admin" => $user['is_admin'] == 1
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "用户名或密码错误"]);
        }
    }

    public function redeem() {
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($data->code) || !isset($data->user_id)) {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data"]);
            return;
        }

        // Check code
        $stmt = $this->db->prepare("SELECT id, is_used FROM activation_codes WHERE code = ?");
        $stmt->execute([$data->code]);
        $code = $stmt->fetch();

        if (!$code) {
            http_response_code(404);
            echo json_encode(["message" => "Invalid code"]);
            return;
        }

        if ($code['is_used']) {
            http_response_code(409);
            echo json_encode(["message" => "Code already used"]);
            return;
        }

        // Activate logic (e.g., extend license logic here, keeping it simple "mark as used")
        // Update code status
        $stmt = $this->db->prepare("UPDATE activation_codes SET is_used = 1, used_by_user_id = ? WHERE id = ?");
        if ($stmt->execute([$data->user_id, $code['id']])) {
            // Here you could also update a 'license_expiry' on the user table
            http_response_code(200);
            echo json_encode(["message" => "激活成功"]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to redeem code"]);
        }
    }
}

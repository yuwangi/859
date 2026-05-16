<?php

class AdminController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function generateCodes() {
        $data = json_decode(file_get_contents("php://input"));
        
        // Simple admin check (in real app, verify middleware)
        // Here we just assume the request is authorized if it reaches here essentially 
        // (but ideally check a header secret or session)

        $amount = isset($data->amount) ? (int)$data->amount : 1;
        $type = isset($data->type) ? $data->type : 'standard';

        $codes = [];
        $stmt = $this->db->prepare("INSERT INTO activation_codes (code, is_used) VALUES (?, 0)");

        for ($i = 0; $i < $amount; $i++) {
            $code = strtoupper(bin2hex(random_bytes(8))); // 16 chars
            $stmt->execute([$code]);
            $codes[] = $code;
        }

        echo json_encode(["message" => "Codes generated", "codes" => $codes]);
    }

    public function toggleRegistration() {
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->enabled)) { // boolean or 0/1
            http_response_code(400);
            echo json_encode(["message" => "Missing 'enabled' parameter"]);
            return;
        }

        $val = $data->enabled ? '1' : '0';
        
        $stmt = $this->db->prepare("UPDATE settings SET setting_value = ? WHERE setting_key = 'registration_enabled'");
        $stmt->execute([$val]);

        echo json_encode(["message" => "Registration setting updated to " . $val]);
    }

    public function getSettings() {
        $stmt = $this->db->query("SELECT setting_key, setting_value FROM settings");
        $settings = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        echo json_encode($settings);
    }
    
    public function getCodes() {
        $stmt = $this->db->query("SELECT * FROM activation_codes ORDER BY created_at DESC LIMIT 50");
        $codes = $stmt->fetchAll();
        echo json_encode($codes);
    }

    public function login() {
         // Re-use AuthController logic or specific admin login
         // For simplicity, reusing same endpoint logic but checking is_admin
         // But here, if we want specific admin login response:
         $data = json_decode(file_get_contents("php://input"));
         if (!isset($data->username) || !isset($data->password)) {
             http_response_code(400); 
             return;
         }
         
         $stmt = $this->db->prepare("SELECT id, password, is_admin FROM users WHERE username = ?");
         $stmt->execute([$data->username]);
         $user = $stmt->fetch();
         
         if ($user && password_verify($data->password, $user['password'])) {
             if ($user['is_admin']) {
                 echo json_encode(["message" => "管理员登录成功", "token" => "admin-token", "is_admin" => true]);
             } else {
                 http_response_code(403);
                 echo json_encode(["message" => "非管理员账号"]);
             }
         } else {
             http_response_code(401);
             echo json_encode(["message" => "用户名或密码错误"]);
         }
    }
}

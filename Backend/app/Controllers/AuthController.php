<?php
require_once __DIR__ . "/../Services/AuthService.php";

class AuthController
{
    private $authService;

    public function __construct(PDO $db)
    {
        $this->authService = new AuthService($db);
    }

    public function login()
    {
        try {
            $data = json_decode(file_get_contents("php://input"), true);
            $result = $this->authService->login($data);
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => 'Logged in successfully',
                'data' => $result
            ]);
        } catch (Exception $e) {
            $code = $e->getCode() && ($e->getcode() > 199 && $e->getCode() <= 599) ? $e->getCode() : 500;
            http_response_code($code);
            echo json_encode([
                'status' => 'error',
                'message' => $e->getMessage()
            ]);
        }
    }

    public function logout()
    {
        try {
            $AuthHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
            if ($AuthHeader === '' && function_exists('getallheaders')) {
                $headers = getallheaders();
                if (is_array($headers)) {
                    $headers = array_change_key_case($headers, CASE_LOWER);
                    $AuthHeader = $headers['authorization'] ?? '';
                }
            }
            if (!preg_match('/Bearer\s(\S+)/', $AuthHeader, $match)) {
                throw new Exception('Token not provided in headers', 401);
            }
            $token = $match[1];
            $this->authService->logout($token);

            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => 'Logged out successfully'
            ]);
        } catch (Exception $e) {
            $code = $e->getCode() && ($e->getcode() > 199 && $e->getCode() <= 599) ? $e->getCode() : 500;
            http_response_code($code);
            echo json_encode([
                'status' => 'error',
                'message' => $e->getMessage()
            ]);
        }
    }
}
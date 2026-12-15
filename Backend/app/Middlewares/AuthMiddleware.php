<?php 

require_once __DIR__."/../Services/AuthService.php";

class AuthMiddleware
{
    private $authService;

    public function __construct(PDO $db)
    {
        $this->authService = new AuthService($db);
    }

    public function handle()
    {
        try{
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '' ;
            if ($authHeader === '' && function_exists('getallheaders')) {
                $headers = getallheaders();
                if (is_array($headers)) {
                    $headers = array_change_key_case($headers, CASE_LOWER);
                    $authHeader = $headers['authorization'] ?? '';
                }
            }
            if (!preg_match('/Bearer\s(\S+)/',$authHeader, $matches)) {
                throw new Exception('Access token not found in headers',401);
            }
    
            $token = $matches[1];
            return $this->authService->validateToken($token);
        } catch (Exception $e) {
            $code = $e->getCode() && ($e->getcode() > 199 && $e->getCode() <= 599) ? $e->getCode() : 500;
            http_response_code($code);
            echo json_encode([
                'status' => 'error',
                'message' => $e->getMessage()
            ]);
            exit();
        }
    }
}

<?php

require_once __DIR__ . '/../Services/UserService.php';

class UserController
{
    private $userService;
    public function __construct($id)
    {
        $this->userService = new UserService($id);
    }

    public function show($id)
    {
        try {
            $result = $this->userService->getUserProfile($id);
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'data' => $result,
            ]);
        } catch (Exception $e) {
            $code = ($e->getCode() >= 100 && $e->getCode() <= 599) ? $e->getCode() : 500;
            http_response_code($code);
            echo json_encode([
                'status' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }

    public function register()
    {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $result = $this->userService->register($data);
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => $result['message'],
                'user_id' => $result['id'],
            ]);
        } catch (Exception $e) {
            $code = ($e->getCode() >= 100 && $e->getCode() <= 599) ? $e->getCode() : 500;
            http_response_code($code);
            echo json_encode([
                'status' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }
}
<?php

require_once __DIR__ . '/../Services/FollowService.php';

class FollowController
{
    private $followService;

    public function __construct($db)
    {
        $this->followService = new FollowService($db);
    }

    static function error($e)
    {
        $code = ($e->getCode() >= 199 && $e->getCode() <= 599) ? $e->getCode() : 500;
        http_response_code($code);
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage(),
        ]);
    }

    public function toggele($authUserId)
    {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $result = $this->followService->toggeleFollow($data, $authUserId);

            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => $result['message'],
                'action' => $result['action'],
            ]);
        } catch (Exception $e) {
            FollowController::error($e);
        }
    }

    public function followers($userId)
    {
        try {
            $data = $this->followService->getFollowers($userId);
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'count' => count($data),
                'data' => $data
            ]);
        } catch (Exception $e) {
            FollowController::error($e);
        }
    }

    public function following($userId)
    {
        try {
            $data = $this->followService->getFollowing($userId);
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'count' => count($data),
                'data' => $data
            ]);
        } catch (Exception $e) {
            FollowController::error($e);
        }
    }
}
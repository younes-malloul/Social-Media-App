<?php
require_once __DIR__ . '/../Services/LikeService.php';

class LikeController
{
    private $likeService;
    public function __construct($db)
    {
        $this->likeService = new LikeService($db);
    }

    public static function error(Exception $e)
    {
        $code = ($e->getCode() && ($e->getCode() >= 199 && $e->getCode() <= 599)) ? $e->getCode() : 500;
        http_response_code($code);
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage(),
        ]);
    }

    public function toggle(int $authUserId)
    {
        try {
            $data = json_decode(file_get_contents('php://input'), true);

            $result = $this->likeService->toggeleLike($data, $authUserId);
            $totalLikes = $this->likeService->getLikesCountByPostId($data['post_id']);

            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'action' => $result['action'],
                'message' => $result['message'],
                'total_likes' => $totalLikes
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }
    }

}
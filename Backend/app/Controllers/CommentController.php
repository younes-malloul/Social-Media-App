<?php
require_once __DIR__ . "/../Services/CommentService.php";

class CommentController
{
    private $commentService;

    public function __construct($db)
    {
        $this->commentService = new CommentService($db);
    }

    public static function error(Exception $e)
    {
        $code = $e->getCode() && ($e->getCode() >= 199 && $e->getCode() <= 500) ? $e->getCode() : 500;
        http_response_code($code);
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage(),
        ]);
    }
    public function index($postId)
    {
        try {
            $comments = $this->commentService->getByPostId($postId);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "count" => count($comments ? $comments : []),
                "data" => $comments
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }
    }

    public function store(int $authUserId)
    {
        try {
            $data = json_decode(file_get_contents("php://input"), true);

            $this->commentService->store($data, $authUserId);
            http_response_code(201);
            echo json_encode([
                "status" => "success",
                "message" => "Comment added successfully"
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }

    }

    public function destroy($id, int $authUserId)
    {
        try {
            $this->commentService->delete($id,$authUserId);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Comment deleted successfully"
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }

    }
}
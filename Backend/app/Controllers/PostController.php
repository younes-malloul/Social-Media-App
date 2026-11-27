<?php
require_once __DIR__ . '/../Services/PostService.php';

class PostController
{
    private $postService;
    public function __construct($db)
    {
        $this->postService = new PostService($db);
    }

    public static function error(Throwable $e) : void
    {
        $code = $e->getCode() && ($e->getCode() >= 199 && $e->getCode() <= 599) ? $e->getCode() : 500;
        http_response_code($code);
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage(),
        ]);
    }

    public function index() : void
    {
        try {
            $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 100;
            $posts = $this->postService->getAllPosts($limit);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "count" => count($posts),
                "data" => $posts,
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }
    }

    public function store(int $authUserId) : void
    {
        try {
            $data = json_decode(file_get_contents("php://input"), true);
            $post = $this->postService->insert($data,$authUserId);
            http_response_code(201);
            echo json_encode([
                "status" => "success",
                "post_id" => $post,
                "message" => "Post created successfully"
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }



    }

    public function show($id) : void
    {
        try {
            $post = $this->postService->findPostById($id);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "data" => $post
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }
    }

    public function update($id,int $authUserId)
    {
        try {
            $data = json_decode(file_get_contents("php://input"), true);

            $this->postService->update($id, $data , $authUserId);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Post updated successfully"
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }

    }

    function destroy($id, int $authUserId)
    {
        try {
            $this->postService->delete($id, $authUserId);
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Post deleted successfully"
            ]);
        } catch (Throwable $e) {
            self::error($e);
        }
    }

}
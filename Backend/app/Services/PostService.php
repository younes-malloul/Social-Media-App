<?php

require_once __DIR__ . "/../Models/Post.php";
require_once __DIR__ . "/../Models/User.php";

class PostService
{
    private $postModel;
    private $userModel;

    public function __construct($db)
    {
        $this->postModel = new Post($db);
        $this->userModel = new User($db);
    }

    public function getAllPosts(int $limit = 100)
    {
        if ($limit <= 0) {
            $limit = 100;
        }
        $limit = min($limit, 500);
        $posts = $this->postModel->getAll($limit);
        return $posts;
    }

    public function insert(array $data, int $authUserId)
    {
        if ( !isset($data["content"]) || !is_string($data['content'])|| empty(trim($data["content"]))) {
            throw new Exception('user_id and content are required fields', 422);
        }

        $imageUrl = isset($data["image_url"]) && is_string($data["image_url"]) && trim($data["image_url"]) !== '' ?
         trim($data["image_url"]) 
         : null;
        $content = $data["content"];

        $user = $this->userModel->getById($authUserId);
        if (!$user) {
            throw new Exception("User not found", 404);
        }

        $result = $this->postModel->create($authUserId, $content, $imageUrl);
        if (!$result) {
            throw new Exception('Failed to create post', 500);
        }

        return $result;

    }

    public function findPostById($postId)
    {
        $postId = $this->normalizePositiveId($postId,'post_id');
        $post = $this->postModel->getById($postId);

        if (!$post) {
            throw new Exception('Post not found', 404);
        }

        return $post;
    }

    public function update($id,array $data,int $authUserId)
    {
        $id = $this->normalizePositiveId($id,'post_id');

        if (!isset($data["content"]) || empty(trim($data["content"]))) {
            throw new Exception("Content is required for update", 422);
        }

        $post = $this->postModel->getById($id);
        if (!$post) {
            throw new Exception("Post not found", 404);
        }

        if ( (int) $post['user_id'] != (int) $authUserId) {
            throw new Exception('Forbidden: You do not own this post', 403);
        }

        $this->postModel->update($id, trim($data['content']));
    }

    public function delete($id, int $authUserId)
    {
        $id = $this->normalizePositiveId($id,'post_id');
        $post = $this->postModel->getById($id);
        if (!$post) {
            throw new Exception("Post not found", 404);
        }

        if ( (int) $post["user_id"] != (int) $authUserId) {
            throw new Exception('Forbidden: You do not own this post', 403);
        }
        $result = $this->postModel->delete($id);
        if (!$result) {
            throw new Exception("Failed to delete post", 500);
        }
    }

    private function normalizePositiveId($rawId, string $fieldName): int
    {
        if (is_int($rawId)) {
            $id = $rawId;
        } elseif (is_string($rawId) && ctype_digit($rawId)) {
            $id = (int) $rawId;
        } else {
            throw new Exception("Invalid {$fieldName}", 400);
        }

        if ($id <= 0) {
            throw new Exception("Invalid {$fieldName}", 400);
        }

        return $id;
    }
}
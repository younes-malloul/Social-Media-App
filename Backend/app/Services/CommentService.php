<?php
require_once __DIR__ . '/../Models/Comment.php';
require_once __DIR__ . '/../Models/Post.php';
require_once __DIR__ . '/../Models/User.php';

class CommentService
{
    private $commentModel;
    private $postModel;
    private $userModel;

    public function __construct($db)
    {
        $this->commentModel = new Comment($db);
        $this->postModel = new Post($db);
        $this->userModel = new User($db);
    }

    public function store($data, int $authUserId)
    {
        if (
            !isset($data["post_id"]) ||
            !isset($data["comment_text"]) ||
            empty(trim($data["comment_text"]))
        ) {
            throw new Exception('user_id, post_id, and comment_text are required', 422);
        }

        $postId = $data['post_id'];

        $user = $this->userModel->getById($authUserId);
        if (!$user) {
            throw new Exception('User not found', 404);
        }

        $post = $this->postModel->getById($postId);
        if (!$post) {
            throw new Exception('Post not found', 404);
        }

        if (!$this->commentModel->create($authUserId, $postId, $data["comment_text"])) {
            throw new Exception("Failed to add comment", 500);
        }
    }

    public function getByPostId($postId)
    {
        $postId = $this->normalizePositiveId($postId, 'post_id');
        $post = $this->postModel->getById($postId);
        if (!$post) {
            throw new Exception("Post not found", 404);
        }

        return $this->commentModel->getByPostId($postId);
    }

    public function delete($id, int $authUserId)
    {
        $comment = $this->commentModel->getById($id);
        if (!$comment) {
            throw new Exception("Comment not found",404);
        }

        if ($comment['user_id'] != $authUserId) {
            throw new Exception('Forbidden : You do not own this comment',403);
        }

        if (!$this->commentModel->delete($id)) {
            throw new Exception("Failed to delete comment", 500);
        }
    }

    public function normalizePositiveId($rawId,$fieldName)
    {
        if (is_int($rawId)) {
            $id = $rawId;
        } elseif (is_string($rawId) && ctype_digit($rawId)) {
            $id = $rawId;
        } else {
            throw new Exception("Invalid {$fieldName}", 400);
        }

        if ($id <= 0) {
            throw new Exception("Invalid {$fieldName}", 400);
        }

        return $id;
    }
}
<?php

require_once __DIR__ . '/../Models/Like.php';
require_once __DIR__ . '/../Models/Post.php';
require_once __DIR__ . '/../Models/User.php';

class LikeService
{
    private $likeModel;
    private $postModel;
    private $userModel;

    public function __construct(PDO $db)
    {
        $this->likeModel = new Like($db);
        $this->postModel = new Post($db);
        $this->userModel = new User($db);
    }

    public function toggeleLike($data, int $authUserId)
    {
        if (!isset($data['post_id'])) {
            throw new Exception('user_id and post_id are required',422);
        }

        $postId = $this->normalizePositiveId($data['post_id'], 'post_id');


        $user = $this->userModel->getById($authUserId);
        if (!$user) {
            throw new Exception('User not found', 404);
        }

        $post = $this->postModel->getById($postId);
        if (!$post) {
            throw new Exception('Post not found', 404);
        }


        

        if ($this->likeModel->isExistLike($authUserId, $postId)) {
            if ($this->likeModel->unlike($authUserId, $postId)) {
                return ["action" => "unliked", "message" => "Like removed successfully"];
            }
            throw new Exception('Unlike post failed', 500);
        } else {
            if ($this->likeModel->like($authUserId, $postId)) {
                return ["action" => "liked", "message" => "Post liked successfully"];
            }
            throw new Exception('Like post failed', 500);
        }
    }

    public function getLikesCountByPostId($postId)
    {
        $post = $this->postModel->getById($postId);
        if (!$post) {
            throw new Exception('Post not found', 404);
        }

        return $this->likeModel->getLikesCountByPostId($postId);
    }

    public function normalizePositiveId($rawId, string $feildName) : int 
    {
        if (is_int($rawId)) {
            $id = $rawId; 
        }elseif (is_string($rawId) && ctype_digit($rawId)) {
            $id = (int) $rawId;
        }else {
            throw new Exception("invalid {$feildName}",400);
            }
            
        if( $id <= 0) {
            throw new Exception("invalid {$feildName}",400);
        }

        return $id ;


    }
}
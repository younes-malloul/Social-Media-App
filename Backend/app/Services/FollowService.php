<?php

require_once __DIR__ . '/../Models/Follow.php';
require_once __DIR__ . '/../Models/User.php';

class FollowService
{
    private $followModel;
    private $userModel;

    public function __construct(PDO $db)
    {
        $this->followModel = new Follow($db);
        $this->userModel = new User($db);
    }

    public function toggleFollow($data, int $authUserId)
    {
        if (!isset($data['following_id'])) {
            throw new Exception('follower_id and following_id are required', 422);
        }


        $followingId = $this->normalizePositiveId($data['following_id'], 'following_id');

        $isExistFollower = $this->userModel->getById($authUserId);
        $isExistFollowing = $this->userModel->getById($followingId);

        if (!$isExistFollower) {
            throw new Exception("follower not found", 404);
        }

        if (!$isExistFollowing) {
            throw new Exception('following not found', 404);
        }

        if ($authUserId == $followingId) {
            throw new Exception('Users cannot follow themselves', 422);
        }

        if ($this->followModel->isExistedFollow($authUserId, $followingId)) {
            if ($this->followModel->unfollow($authUserId, $followingId)) {
                return ["action" => "unfollow", "message" => "successfully unfollowed user"];
            }
            throw new Exception('unfollow the user failed', 500);
        } else {
            if ($this->followModel->follow($authUserId, $followingId)) {
                return ["action" => "follow", "message" => "successfully followed user"];
            }
            throw new Exception("follow the user failed", 500);
        }
    }

    public function getFollowers($userId)
    {
        $user = $this->userModel->getById($userId);
        if (!$user) {
            throw new Exception('User not found', 404);
        }

        return $this->followModel->getFollowers(($userId));
    }

    public function getFollowing($userId)
    {
        $user = $this->userModel->getById($userId);
        if (!$user) {
            throw new Exception('User not found', 404);
        }

        return $this->followModel->getFollowing(($userId));
    }

    public function normalizePositiveId($rawId, string $feildName)
    {
        if (is_int($rawId)) {
            $id = $rawId;
        } elseif (is_string($rawId) && ctype_digit($rawId)) {
            $id = (int) $rawId;
        } else {
            throw new Exception("Invalid {$feildName}",400);
            }
            
        if($id <= 0) {
            throw new Exception("Invalid {$feildName}",400);
        }

        return $id;
    }
}

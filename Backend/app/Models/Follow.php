<?php

class Follow
{
    private $conn;
    private $table = 'follows';
    public function __construct(PDO $db)
    {
        $this->conn = $db;
    }

   

    public function isExistedFollow($followerId, $followingId)
    {
        $query = "SELECT id FROM $this->table 
        WHERE following_id = :following_id AND follower_id = :follower_id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([
            ":following_id" => $followingId,
            ":follower_id" => $followerId
        ]);
        return $stmt->rowCount() > 0;
    }

    public function follow($followerId, $followingId)
    {
        $query = "INSERT INTO $this->table (following_id, follower_id)
            VALUES (:following_id, :follower_id)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            ":following_id" => $followingId,
            ":follower_id" => $followerId
        ]);
    }

    public function unfollow($followerId, $followingId)
    {
        $query = "DELETE FROM $this->table WHERE 
            following_id = :following_id AND follower_id = :follower_id";

        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            ":following_id" => $followingId,
            ":follower_id" => $followerId
        ]);
    }

    public function getFollowers($userId)
    {
        $query = "SELECT f.created_at, u.id, u.username FROM $this->table f
        JOIN users u ON f.follower_id = u.id WHERE f.following_id = ? 
        ORDER BY f.created_at DESC ";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function getFollowing($userId)
    {
        $query = "SELECT u.id, u.username, f.created_at FROM $this->table f
        JOIN users u ON f.following_id = u.id WHERE f.follower_id = ?
        ORDER BY f.created_at DESC ";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
}
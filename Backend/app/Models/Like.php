<?php
class Like
{
    private $conn;
    private $table = 'likes';

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function isExistLike($userId, $postId)
    {
        $query = "SELECT id FROM $this->table WHERE user_id = :user_id AND post_id = :post_id LIMIT 1 ";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([
            ":user_id" => (int)$userId,
            ":post_id" => (int)$postId
        ]);
        $result = $stmt->fetch();
        return $result ? true : false;
    }

    public function unlike($userId, $postId)
    {
        $query = "DELETE FROM $this->table WHERE user_id = :user_id AND post_id = :post_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            ":user_id" => $userId,
            ":post_id" => $postId
        ]);
    }

    public function like($userId, $postId)
    {
        $query = "INSERT INTO $this->table (user_id, post_id) VALUES (:user_id, :post_id)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            ":user_id" => $userId,
            ":post_id" => $postId
        ]);
    }


    public function getLikesCountByPostId($postId)
    {
        $query = "SELECT COUNT(*) as totale_likes FROM $this->table WHERE post_id = :post_id";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([":post_id" => $postId]);
        $result = $stmt->fetch();
        return $result ? $result["totale_likes"] : 0;

    }
}
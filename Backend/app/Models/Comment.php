<?php
class Comment
{
    private $db;
    private $table = "comments";

    public function __construct($db)
    {
        $this->db = $db;
    }

    public function getByPostId($id)
    {
        $query = "SELECT c.id, c.comment_text, c.created_at, u.id as user_id, u.username
        FROM $this->table c JOIN users u ON c.user_id = u.id WHERE c.post_id = :post_id 
        ORDER BY c.created_at ASC";

        $stmt = $this->db->prepare($query);

        $stmt->bindParam(":post_id", $id);

        $stmt->execute();

        return $stmt->fetchAll();

    }

    public function create($userId, $postId, $coment_text)
    {
        $query = "INSERT INTO $this->table (user_id, post_id, comment_text)
         VALUES (:user_id, :post_id, :comment_text) ";

        $stmt = $this->db->prepare($query);
        $stmt->bindParam(":user_id", $userId);
        $stmt->bindParam(":post_id", $postId);
        $stmt->bindParam(":comment_text", $coment_text);

        return $stmt->execute();
    }

    public function getById($id)
    {
        $query = "SELECT * FROM $this->table WHERE id = ? LIMIT 1";

        $stmt = $this->db->prepare($query);
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function delete($id)
    {
        $query = "DELETE FROM $this->table WHERE id = ?";

        $stmt = $this->db->prepare($query);
        return $stmt->execute([$id]);
    }
}
<?php

class Post
{
    private $conn;
    private $table = "posts";

    public function __construct(PDO $db)
    {
        $this->conn = $db;
    }

    public function getAll($limit = 100)
    {
        $limit = max(1, min(100, (int) $limit));
        $query = " SELECT p.id, p.content, p.image_url, p.created_at, u.username , u.id as user_id
         FROM  $this->table p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC LIMIT :limit ";
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function create($userId, $content, $imageUrl = null)
    {
        $query = "INSERT INTO $this->table (user_id, content, image_url) VALUE (:user_id, :content, :image_url)";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":user_id", $userId);
        $stmt->bindParam(":content", $content);
        $stmt->bindParam(":image_url", $imageUrl);

        $stmt->execute();
        return $this->conn->lastInsertId();
    }

    public function getById($id)
    {
        $id = (int) $id;
        $query = "SELECT p.id , p.content , p.image_url , p.created_at , u.username , u.id as user_id
        FROM $this->table p JOIN users u ON p.user_id = u.id WHERE p.id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        if ($stmt && $stmt->execute()) {
            return $stmt->fetch();
        }
        return false;
    }

    public function update($id, $content)
    {
        $query = "UPDATE $this->table SET content = :content WHERE id = :id ";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":id", $id);
        $stmt->bindParam(":content", $content);

        return $stmt->execute();
    }

    public function delete($id)
    {
        $query = "DELETE FROM $this->table WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }

}

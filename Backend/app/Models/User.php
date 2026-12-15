<?php

class User
{
    private $conn;
    private $table = 'users';

    public function __construct(PDO $db)
    {
        $this->conn = $db;
    }

    public function getByemail($email)
    {
        $query = "SELECT id, username, email, password_hash FROM $this->table WHERE email = ? LIMIT 1";
        $stmt = $this->conn->prepare($query);
        if ($stmt->execute([$email])) {
            return $stmt->fetch();
        }

    }

    public function getById($id)
    {
        $id = (int) $id;
        $query = "SELECT id, username, email, bio, created_at FROM $this->table WHERE id = ? LIMIT 1";
        $stmt = $this->conn->prepare($query);
        if ($stmt && $stmt->execute([$id])) {
            return $stmt->fetch();
        }
        return false;
    }

    public function create($username, $email, $password_hash)
    {
        
        $query = "INSERT INTO $this->table (username, email, password_hash)
         VALUES (:username, :email, :pwd)";

        $stmt = $this->conn->prepare($query);
        if (
            $stmt->execute([
                'username' => $username,
                'email' => $email,
                'pwd' => $password_hash
            ])
        ) {
            return $this->conn->lastInsertId();
        } 
        return false;
        
    }
}

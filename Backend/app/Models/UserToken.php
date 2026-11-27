<?php

class UserToken
{
    public $conn;
    public $table = 'user_tokens';

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function createToken($userId, $token, $expiresAt)
    {
        $query = "INSERT INTO $this->table (user_id, token, expires_at)
        VALUES (:user_id,:token,:expires_at)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            ':user_id' => $userId,
            ':token' => $token,
            ':expires_at' => $expiresAt
        ]);
    }

    public function findValidToken($token)
    {
        $query = "SELECT * FROM $this->table WHERE token = :token AND
        expires_at > NOW() LIMIT 1";

        $stmt = $this->conn->prepare($query);
        $stmt->execute([
            ':token' => $token
        ]);
        $result = $stmt->fetch();
        return $result ? $result : false;
    }

    public function deleteToken($token)
    {
        $query = "DELETE FROM $this->table WHERE token = :token";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            'token' => $token
        ]);
    }

    public function deleteExpiredToken()
    {
        $query = "DELETE FROM $this->table WHERE expires_at <= NOW()";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute();
    }
}
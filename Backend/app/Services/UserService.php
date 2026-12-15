<?php

require_once __DIR__ . '/../Models/User.php';

class UserService
{
    private $userModel;

    public function __construct($db)
    {
        $this->userModel = new User($db);
    }

    public function getUserProfile($id)
    {
        $id = $this->normalizePositiveId($id, 'user_id');
        $user = $this->userModel->getById($id);
        if (!$user) {
            throw new Exception('User not found',422);
        }
        return $user;
    }

    public function register($data)
    {
        if (
            !isset($data["username"]) || empty(trim($data["username"])) ||
            !isset($data["email"]) || empty(trim($data["email"])) ||
            !isset($data["password"]) || empty(trim($data["password"]))
        ) {
            throw new Exception("username and email and password are required",422);
        }
        
        if (!filter_var(trim($data["email"]), FILTER_VALIDATE_EMAIL)) {
            throw new Exception("Invalid email address",422);
        }

        if (strlen($data["password"]) < 8) {
            throw new Exception("Password must be at least 8 characters",422);
        }

        if($this->userModel->getByemail($data["email"])) {
            throw new Exception("Email already exists",422);
        }
        $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);
        $result = $this->userModel->create($data['username'], $data['email'], $hashedPassword);

        if (!$result) {
            throw new Exception('Failed to register user in database',500);
        }

        return ['message' => 'User registered successfully', 'id' => $result];
        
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

        if ($id <= 0) {
            throw new Exception("Inavlid {$feildName}",400);
        }

        return $id;
    }
}

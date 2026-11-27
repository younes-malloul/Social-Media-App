<?php

require_once __DIR__ . "/../Models/User.php";
require_once __DIR__ . "/../Models/UserToken.php";

class AuthService
{
    private $userModel;
    private $userTokenModel;

    public function __construct($db)
    {
        $this->userModel = new User($db);
        $this->userTokenModel = new UserToken($db);
    }

    public function login($data)
    {
        if (
            !isset($data["password"]) &&
            !isset($data['email']) &&
            empty(trim($data['password'])) &&
            empty(trim($data['email']))
        ) {
            throw new Exception('password and email are required', 422);
        }

        $email = $data['email'];
        $password = $data['password'];

        $user = $this->userModel->getByEmail($email);
        if (!$user) {
            throw new Exception('Invalid email or password', 401);
        }

        if (!password_verify($password, $user['password_hash'])) {
            throw new Exception('Invalid email or password', 401);
        }

        $token = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+24 hours'));

        $tokenCreated = $this->userTokenModel->createToken($user['id'], $token, $expiresAt);

        if (!$tokenCreated) {
            throw new Exception('Failed to generate authentication token', 500);
        }

        return [
            'token' => $token,
            'expires_at' => $expiresAt,
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'username' => $user['username'],
            ]
        ];
    }

    public function logout($token)
    {
        if (!$token) {
            throw new Exception('Token is required',400);
        }

        return $this->userTokenModel->deleteToken($token);
    }

    public function validateToken($token)
    {
        if (empty($token)) {
            throw new Exception('token not provided',401);
        }

        $tokendata = $this->userTokenModel->findValidToken($token);
        if (!$tokendata) {
            throw new Exception('Invalid or expired token',401);
        }

        return $tokendata['user_id'];
    }
}
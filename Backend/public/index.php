<?php
header('content-type: application/json');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
set_error_handler(function ($severity, $message, $file, $line) {

    if (!(error_reporting() & $severity)) {
        return;
    }

    throw new ErrorException($message, 0, $severity, $file, $line);
});

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../app/Controllers/PostController.php';
require_once __DIR__ . '/../app/Controllers/CommentController.php';
require_once __DIR__ . '/../app/Controllers/LikeController.php';
require_once __DIR__ . '/../app/Controllers/FollowController.php';
require_once __DIR__ . '/../app/Controllers/UserController.php';
require_once __DIR__ . '/../app/Controllers/AuthController.php';
require_once __DIR__ . '/../app/Routes/Router.php';


$method = $_SERVER['REQUEST_METHOD'];
$url = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$scriptName = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
if ($scriptName !== '/' && str_starts_with($url, $scriptName)) {
    $url = substr($url, strlen($scriptName));
}
$path = '/' . trim($url, '/');


$dataBase = new Database();
$db = $dataBase->getConnection();
$postcontroller = new PostController($db);
$commentController = new CommentController($db);
$likeController = new LikeController($db);
$followController = new FollowController($db);
$userController = new UserController($db);

try {
    $router = new Router($db);


    $router->add('POST', '/api/login', AuthController::class, 'login', false);
    $router->add('GET', '/api/posts', PostController::class, 'index', false);
    $router->add('GET', '/api/posts/{id}', PostController::class, 'show', false);
    $router->add('GET', '/api/posts/{id}/comments', CommentController::class, 'index', false);
    $router->add('GET', '/api/users/{id}/followers', FollowController::class, 'followers', false);
    $router->add('GET', '/api/users/{id}/following', FollowController::class, 'following', false);
    $router->add('POST', '/api/register', UserController::class, 'register', false);
    $router->add('GET', '/api/users/{id}', UserController::class, 'show', false);

    $router->add('POST', '/api/logout', AuthController::class, 'logout', true);
    $router->add('POST', '/api/likes', LikeController::class, 'toggle', true);
    $router->add('POST', '/api/posts', PostController::class, 'store', true);
    $router->add('PUT', '/api/posts/{id}', PostController::class, 'update', true);
    $router->add('DELETE', '/api/posts/{id}', PostController::class, 'destroy', true);
    $router->add('POST', '/api/comments', CommentController::class, 'store', true);
    $router->add('DELETE', '/api/comments/{id}', CommentController::class, 'destroy', true);
    $router->add('POST', '/api/follows', FollowController::class, 'toggle', true);

    if (!$router->dispatch($path, $method)) {
        http_response_code(404);
        echo json_encode([
            'status' => 'error',
            'message' => 'Endpoint Not Found',
            'path' => $path
        ]);
    }
} catch (Throwable $e) {
    $code = ($e->getCode() >= 199 && $e->getCode() <= 599) ? (int) $e->getCode() : 500;
    http_response_code($code);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
    ]);
}

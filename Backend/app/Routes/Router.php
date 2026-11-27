<?php
require_once __DIR__.'/../Middlewares/AuthMiddleware.php';

class Router
{
    private array $routes = [];
    private PDO $db ;

    public function __construct($db)
    {
        $this->db = $db;
    }

    public function add(
        string $method,
        string $path,
        string $controller,
        string $action,
        bool $authRequired
    ) {
        $this->routes[] = [
            'method' => strtoupper(trim($method)),
            'path' => '/' . trim($path,'/'),
            'controller' => trim($controller),
            'action' => trim($action),
            'auth_required' => $authRequired,
        ];

    }

    public function dispatch(string $path,string $method)
    {
        $method = strtoupper(trim($method));
        $path = '/' . trim($path,'/');
        
        foreach( $this->routes as $route ) {
            if( $route['method'] !== $method ) {
                continue;
            }

            $param = $this->matchPath($route['path'], $path);
            if ($param === null) {
                
                continue;
            }

            $authUserId = null ;
            if ($route['auth_required']) {
                $auth = new AuthMiddleware($this->db);
                $authUserId = $auth->handle();
            }

            $controllerClass = $route['controller'];
            $action = $route['action'];

            if (!class_exists($controllerClass)) {
                throw new Exception("Controller {$controllerClass} not found", 500);
            }

            $controller = new $controllerClass($this->db);

            if(!method_exists($controller, $action)) {
                throw new Exception("Action {$action} not found in {$controllerClass}", 500);
            }

            $args = array_values($param);
            if ( $route["auth_required"] ) {
                $args[] = (int) $authUserId;
            }

            $controller->$action(...$args);
            return true;
        }
        return false;
    }

    private function matchPath(string $routePath, string $requestPath): ?array
    {
        $pattern = preg_replace('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', '(?P<$1>[0-9]+)', $routePath);
        $regex = '#^' . $pattern . '$#';

        if (!preg_match($regex, $requestPath, $matches)) {
            return null;
        }

        $params = [];
        foreach ($matches as $key => $value) {
            if (is_string($key)) {
                $params[$key] = $value;
            }
        }

        return $params;
    }
}
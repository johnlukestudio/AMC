<?php
/**
 * Front controller for paths nginx does not have as files.
 *
 * Real pages are static HTML, and nginx serves those itself. When a path is
 * missing, this host hands the request to /index.php (the old WordPress
 * entry). "/" still prints the static homepage. Every other path prints
 * 404.html with HTTP 404, so search engines do not treat it as a page.
 * Do not send unknown URLs to the homepage.
 */
declare(strict_types=1);

if (PHP_SAPI === "cli-server") {
    $local = __DIR__ . (string) (parse_url($_SERVER["REQUEST_URI"] ?? "/", PHP_URL_PATH) ?: "/");
    if (is_file($local) && realpath($local) !== __FILE__) {
        return false;
    }
}

/**
 * Original request path. try_files keeps this in REQUEST_URI.
 */
function amc_request_path(): string
{
    $path = parse_url((string) ($_SERVER["REQUEST_URI"] ?? "/"), PHP_URL_PATH);
    if (!is_string($path) || $path === "") {
        return "/";
    }
    $path = rawurldecode($path);
    if (str_contains($path, "\0")) {
        return "/";
    }
    return $path;
}

function amc_send_html(string $file, int $status): void
{
    if (!is_file($file)) {
        http_response_code($status === 200 ? 500 : $status);
        header("Content-Type: text/plain; charset=UTF-8");
        header("X-Robots-Tag: noindex, nofollow");
        echo $status === 200 ? "The homepage is unavailable.\n" : "Not Found\n";
        return;
    }

    http_response_code($status);
    header("Content-Type: text/html; charset=UTF-8");
    header("X-Content-Type-Options: nosniff");

    if ($status === 404) {
        header("X-Robots-Tag: noindex, nofollow");
        header("Cache-Control: no-cache, must-revalidate");
    } else {
        $mtime = filemtime($file);
        if ($mtime !== false) {
            header("Last-Modified: " . gmdate("D, d M Y H:i:s", $mtime) . " GMT");
            $since = $_SERVER["HTTP_IF_MODIFIED_SINCE"] ?? "";
            if (is_string($since) && $since !== "" && strtotime($since) >= $mtime) {
                http_response_code(304);
                return;
            }
        }
    }

    $size = filesize($file);
    if ($size !== false) {
        header("Content-Length: " . (string) $size);
    }
    if (($_SERVER["REQUEST_METHOD"] ?? "GET") === "HEAD") {
        return;
    }
    readfile($file);
}

$path = amc_request_path();

if ($path === "/index.php") {
    $query = str_replace(["\r", "\n"], "", (string) ($_SERVER["QUERY_STRING"] ?? ""));
    header("Location: /" . ($query !== "" ? "?" . $query : ""), true, 301);
    header("X-Robots-Tag: noindex");
    header("Cache-Control: public, max-age=86400");
    return;
}

$home = $path === "/" || $path === "/index.html";
amc_send_html($home ? __DIR__ . "/index.html" : __DIR__ . "/404.html", $home ? 200 : 404);

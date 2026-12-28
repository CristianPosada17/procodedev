<?php
/*
  Aviso de los formularios de contacto del sitio (Nombre + Email). Reach guarda
  el contacto y manda la respuesta automática, pero no avisa a nadie: esto
  registra el envío y te manda el correo. No escribe a la persona.
*/
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body);
    exit;
}
function clean($value, int $max): string {
    if (!is_string($value)) return '';
    $value = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', strip_tags($value)) ?? '';
    return trim(mb_substr(trim($value), 0, $max));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, ['ok' => false]);
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$allowed = in_array($host, ['localhost', '127.0.0.1'], true) ? ['localhost', '127.0.0.1'] : ['procodedev.com', 'www.procodedev.com'];
$originHost = strtolower((string) (parse_url($_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? ''), PHP_URL_HOST) ?: ''));
if (!in_array($originHost, $allowed, true)) reply(403, ['ok' => false]);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) reply(415, ['ok' => false]);

$private = dirname(__DIR__, 2) . '/private';
$config = [];
if (is_file("$private/procode-leads-config.php")) {
    $loaded = include "$private/procode-leads-config.php";
    if (is_array($loaded)) $config = $loaded;
}
$dir = "$private/leads";
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) reply(500, ['ok' => false]);
$docRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: '';
$realDir = realpath($dir) ?: '';
if ($realDir === '' || ($docRoot !== '' && strpos($realDir . DIRECTORY_SEPARATOR, $docRoot . DIRECTORY_SEPARATOR) === 0)) reply(500, ['ok' => false]);

// Límite por visitante: 5 cada 10 minutos, 20 al día.
$now = time();
$bucket = "$dir/rate-" . substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|pcd-aviso'), 0, 24);
$hits = is_file($bucket) ? (json_decode((string) @file_get_contents($bucket), true) ?: []) : [];
$hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 86400));
if (count($hits) >= 20 || count(array_filter($hits, fn($t) => $t > $now - 600)) >= 5) reply(429, ['ok' => false]);
$hits[] = $now;
@file_put_contents($bucket, json_encode($hits), LOCK_EX);

$raw = (string) file_get_contents('php://input', false, null, 0, 6001);
if (strlen($raw) > 6000) reply(413, ['ok' => false]);
$in = json_decode($raw, true);
if (!is_array($in) || !empty($in['botcheck'])) reply(400, ['ok' => false]);

$name = clean($in['name'] ?? '', 80);
$email = strtolower(clean($in['email'] ?? '', 120));
if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL)) reply(422, ['ok' => false]);

$lead = [
    'id' => 'PC-' . date('ymd') . '-' . bin2hex(random_bytes(3)),
    'fecha' => date('c'),
    'estado' => 'nuevo',
    'formulario' => 'contacto',
    'nombre' => $name,
    'contacto' => $email,
    'servicio' => clean($in['service'] ?? '', 120),
    'plan' => clean($in['plan'] ?? '', 80),
    'pagina' => clean($in['page'] ?? '', 120),
    'origen' => clean($in['source'] ?? '', 200),
];
$line = json_encode($lead, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
$saved = @file_put_contents("$dir/leads.jsonl", $line, FILE_APPEND | LOCK_EX) === strlen($line);

$text = "Nuevo contacto desde la web · {$lead['id']}\n\n";
foreach (['nombre', 'contacto', 'servicio', 'plan', 'pagina', 'origen'] as $k) $text .= "$k: {$lead[$k]}\n";
require __DIR__ . '/_correo.php';
$sent = notify_team($config, "Nuevo contacto web: $name ({$lead['id']})", $text, $email);

reply($saved || $sent ? 200 : 500, ['ok' => $saved || $sent]);

<?php
/*
  Registro de prospectos del diagnóstico (/crecimiento-web/).

  Responde {ok:true} SOLO si el prospecto quedó escrito en disco. Después
  avisa al equipo (correo y, si está configurado, Hostinger Reach y Monday);
  un fallo en esos avisos no pierde el prospecto.

  Datos: <carpeta del dominio>/private/leads/leads.jsonl (un JSON por línea),
  FUERA de public_html. Nunca se sirve por web.

  Configuración opcional en <dominio>/private/procode-leads-config.php:
    <?php return [
      'notify_to'       => 'info@procodedev.com',
      'mail_from'       => 'info@procodedev.com',  // buzón real del dominio
      'reach_form'      => 'fab413de-a196-4b66-a247-c4c68da898d3', // '' = no enviar
      'monday_token'    => '',   // vacío = Monday desactivado
      'monday_board_id' => '',
      // Envío por el buzón real (recomendado). Sin contraseña se usa mail().
      'smtp_url'        => 'smtps://smtp.hostinger.com:465',
      'smtp_user'       => 'info@procodedev.com',
      'smtp_pass'       => '',
      // Token de la API de Hostinger: guarda cada respuesta en Reach.
      'reach_token'     => '',
    ];
  No se envía ningún correo automático a la dirección que escriba la
  persona: serviría para mandar correo a terceros desde este dominio.
*/

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Texto de una línea, sin etiquetas ni caracteres de control. */
function clean($value, int $max): string {
    if (!is_string($value)) return '';
    $value = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', strip_tags($value)) ?? '';
    return trim(mb_substr(trim($value), 0, $max));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, ['ok' => false, 'error' => 'method']);

// ── Origen ─────────────────────────────────────────────────────────────
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$isLocal = in_array($host, ['localhost', '127.0.0.1'], true);
$allowed = ['procodedev.com', 'www.procodedev.com'];
if ($isLocal) $allowed = ['localhost', '127.0.0.1'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$originHost = strtolower((string) (parse_url($origin, PHP_URL_HOST) ?: ''));
if (!in_array($originHost, $allowed, true)) reply(403, ['ok' => false, 'error' => 'origin']);
// Exigir JSON obliga a otros sitios a pasar por el preflight de CORS.
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) reply(415, ['ok' => false, 'error' => 'type']);

// ── Carpeta privada ────────────────────────────────────────────────────
$private = dirname(__DIR__, 2) . '/private';
$config = [];
if (is_file("$private/procode-leads-config.php")) {
    $loaded = include "$private/procode-leads-config.php";
    if (is_array($loaded)) $config = $loaded;
}
$dir = "$private/leads";
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
    error_log('diagnostico: no se pudo crear la carpeta de leads');
    reply(500, ['ok' => false, 'error' => 'storage']);
}
$docRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: '';
$realDir = realpath($dir) ?: '';
if ($realDir === '' || ($docRoot !== '' && strpos($realDir . DIRECTORY_SEPARATOR, $docRoot . DIRECTORY_SEPARATOR) === 0)) {
    error_log('diagnostico: la carpeta de leads quedaría pública');
    reply(500, ['ok' => false, 'error' => 'storage']);
}

// ── Límite por visitante (IP con hash) ─────────────────────────────────
$now = time();
$bucket = "$dir/rate-" . substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|pcd'), 0, 24);
$hits = is_file($bucket) ? (json_decode((string) @file_get_contents($bucket), true) ?: []) : [];
$hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 86400));
if (count($hits) >= 20 || count(array_filter($hits, fn($t) => $t > $now - 600)) >= 5) {
    reply(429, ['ok' => false, 'error' => 'rate_limited']);
}
$hits[] = $now;
@file_put_contents($bucket, json_encode($hits), LOCK_EX);

// ── Entrada ────────────────────────────────────────────────────────────
$raw = (string) file_get_contents('php://input', false, null, 0, 12001);
if (strlen($raw) > 12000) reply(413, ['ok' => false, 'error' => 'size']);
$in = json_decode($raw, true);
if (!is_array($in)) reply(400, ['ok' => false, 'error' => 'json']);

// Trampa para bots y envíos imposiblemente rápidos.
if (($in['website_confirm'] ?? '') !== '' || (int) ($in['elapsed_ms'] ?? 0) < 3000) {
    reply(400, ['ok' => false, 'error' => 'rejected']);
}

$name = clean($in['name'] ?? '', 80);
$business = clean($in['business'] ?? '', 120);
$channel = ($in['channel'] ?? '') === 'email' ? 'email' : 'whatsapp';
$contact = clean($in['contact'] ?? '', 120);
$errors = [];
if (mb_strlen($name) < 2) $errors[] = 'name';
if (mb_strlen($business) < 2) $errors[] = 'business';
if ($channel === 'email') {
    $contact = strtolower($contact);
    if (!filter_var($contact, FILTER_VALIDATE_EMAIL)) $errors[] = 'contact';
    $key = $contact;
} else {
    $key = preg_replace('/\D/', '', $contact);
    if (!preg_match('/^[\d\s()+.\-]+$/', $contact) || strlen($key) < 10 || strlen($key) > 15) $errors[] = 'contact';
    $key = substr($key, -10);
}
if (($in['consent'] ?? false) !== true) $errors[] = 'consent';
if ($errors) reply(422, ['ok' => false, 'error' => 'validation', 'fields' => $errors]);

// La URL solo se guarda como texto: el servidor nunca la visita (sin SSRF).
$url = clean($in['url'] ?? '', 200);
if ($url !== '' && !preg_match('~^(https?://)?[\p{L}\d.\-]+\.[\p{L}]{2,}([/?#]\S*)?$~u', $url)) {
    $url = '(no válida) ' . $url;
}

$attr = [];
foreach (['session', 'first'] as $scope) {
    foreach (['source', 'medium', 'campaign', 'content', 'term', 'click_id', 'referrer', 'landing', 'ts'] as $k) {
        $v = clean($in['attribution'][$scope][$k] ?? '', 120);
        if ($v !== '') $attr[$scope][$k] = $v;
    }
}

$lead = [
    'id' => 'PC-' . date('ymd') . '-' . bin2hex(random_bytes(3)),
    'fecha' => date('c'),
    'estado' => 'nuevo',
    'nombre' => $name,
    'negocio' => $business,
    'medio' => $channel,
    'contacto' => $contact,
    'giro' => clean($in['industry'] ?? '', 80),
    'servicio_interes' => clean($in['recommendation'] ?? '', 120),
    'pagina_actual' => clean($in['web'] ?? '', 60),
    'url' => $url,
    'respuestas' => [
        'objetivo' => clean($in['goal'] ?? '', 80),
        clean($in['follow_question'] ?? '', 90) ?: 'seguimiento' => clean($in['follow_answer'] ?? '', 90),
        'comentario' => clean($in['extra'] ?? '', 500),
    ],
    'origen' => $attr,
    'pagina' => clean($in['page'] ?? '', 120),
    'consentimiento' => ['contacto' => true, 'fecha' => date('c'), 'texto' => 'Acepto que ProCode Systems me contacte sobre este diagnóstico.'],
    'clave' => hash('sha256', $key),
];

// ── Guardar (con bloqueo, para que dos envíos no se pisen) ─────────────
$fh = @fopen("$dir/leads.jsonl", 'c+');
if (!$fh || !flock($fh, LOCK_EX)) reply(500, ['ok' => false, 'error' => 'storage']);
$previous = null;
while (($line = fgets($fh)) !== false) {
    $row = json_decode($line, true);
    if (is_array($row) && ($row['clave'] ?? '') === $lead['clave'] && strtotime($row['fecha'] ?? '') > $now - 86400) {
        $previous = $row;
    }
}
if ($previous) $lead['actualiza_a'] = $previous['id'];
$line = json_encode($lead, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
fseek($fh, 0, SEEK_END);
$written = fwrite($fh, $line);
$flushed = fflush($fh);
flock($fh, LOCK_UN);
fclose($fh);
if ($written !== strlen($line) || !$flushed) reply(500, ['ok' => false, 'error' => 'storage']);

// ── Avisos ─────────────────────────────────────────────────────────────
// Repetido en 24 h: también se avisa (puede traer datos nuevos), marcado como
// actualización; no se vuelve a crear en Reach ni en Monday.
$kind = $previous ? "Actualización de {$previous['id']}" : 'Nuevo prospecto';
$text = "$kind · {$lead['id']}\n\n";
foreach (['nombre', 'negocio', 'medio', 'contacto', 'giro', 'servicio_interes', 'pagina_actual', 'url'] as $k) {
    $text .= "$k: {$lead[$k]}\n";
}
foreach ($lead['respuestas'] as $q => $a) $text .= "$q: $a\n";
foreach ($attr as $scope => $values) {
    $text .= "\norigen ($scope): ";
    foreach ($values as $k => $v) $text .= "$k=$v · ";
}
if ($channel === 'whatsapp') {
    $phone = preg_replace('/\D/', '', $contact);
    if (strlen($phone) === 10) $phone = '52' . $phone;
    $text .= "\n\nAbrir chat: https://wa.me/$phone\n";
}

require __DIR__ . '/_correo.php';
notify_team($config, "$kind: $business ({$lead['id']})", $text, $channel === 'email' ? $contact : '');

require __DIR__ . '/_reach.php';
if ($previous) {
    reach_sync($config, $lead, $dir);
    reply(200, ['ok' => true, 'duplicate' => true, 'id' => $previous['id']]);
}

function post_json(string $url, array $body, array $headers = []): array {
    if (!function_exists('curl_init')) return [];
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($body),
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 5,
    ]);
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    // Monday responde 200 aunque la consulta falle.
    if ($code < 200 || $code >= 300 || strpos((string) $res, '"errors"') !== false) {
        error_log('diagnostico: fallo al avisar a ' . parse_url($url, PHP_URL_HOST) . " ($code)");
    }
    curl_close($ch);
    return json_decode((string) $res, true) ?: [];
}

// En localhost no se avisa a servicios externos (son pruebas).
if (!$isLocal) {
    $reach = $config['reach_form'] ?? 'fab413de-a196-4b66-a247-c4c68da898d3';
    if ($channel === 'email' && $reach !== '') {
        post_json("https://reach.hostinger.com/api/v1/forms/$reach/submit", ['name' => $name, 'email' => $contact]);
    }
    if (!empty($config['monday_token']) && !empty($config['monday_board_id'])) {
        $auth = ['Authorization: ' . $config['monday_token']];
        $item = post_json('https://api.monday.com/v2', [
            'query' => 'mutation ($board: ID!, $name: String!) { create_item (board_id: $board, item_name: $name) { id } }',
            'variables' => ['board' => (string) $config['monday_board_id'], 'name' => "$business · $name"],
        ], $auth);
        if (!empty($item['data']['create_item']['id'])) {
            post_json('https://api.monday.com/v2', [
                'query' => 'mutation ($item: ID!, $body: String!) { create_update (item_id: $item, body: $body) { id } }',
                'variables' => ['item' => $item['data']['create_item']['id'], 'body' => nl2br(htmlspecialchars($text))],
            ], $auth);
        }
    }
}

reach_sync($config, $lead, $dir);

reply(200, ['ok' => true, 'duplicate' => false, 'id' => $lead['id']]);

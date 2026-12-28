<?php
// Envío de avisos al equipo, compartido por diagnostico.php y aviso.php.
// Solo define funciones: abrirlo directamente no hace nada.
declare(strict_types=1);

/**
 * Envío autenticado por el buzón del dominio (llega mucho mejor que mail()).
 * Todas las cabeceras van sin saltos de línea: nombre y correo ya pasaron por
 * clean() y la validación.
 */
function send_smtp(array $config, string $from, string $to, string $subject, string $text, string $replyTo): bool {
    if (!function_exists('curl_init')) return false;
    $message = 'Date: ' . date('r') . "\r\n"
        . "From: ProCode web <$from>\r\nTo: <$to>\r\n"
        . ($replyTo !== '' ? "Reply-To: <$replyTo>\r\n" : '')
        . "Subject: $subject\r\nMIME-Version: 1.0\r\n"
        . "Content-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text));
    $stream = fopen('php://temp', 'r+');
    fwrite($stream, $message);
    rewind($stream);
    $ch = curl_init($config['smtp_url'] ?? 'smtps://smtp.hostinger.com:465');
    curl_setopt_array($ch, [
        CURLOPT_USERNAME => $config['smtp_user'],
        CURLOPT_PASSWORD => $config['smtp_pass'],
        CURLOPT_MAIL_FROM => "<$from>",
        CURLOPT_MAIL_RCPT => ["<$to>"],
        CURLOPT_UPLOAD => true,
        CURLOPT_INFILE => $stream,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
    ]);
    // En Windows (pruebas locales) usa los certificados del sistema.
    if (PHP_OS_FAMILY === 'Windows' && defined('CURLSSLOPT_NATIVE_CA')) {
        curl_setopt($ch, CURLOPT_SSL_OPTIONS, CURLSSLOPT_NATIVE_CA);
    }
    $ok = curl_exec($ch) !== false;
    if (!$ok) error_log('diagnostico: SMTP falló: ' . curl_error($ch));
    curl_close($ch);
    fclose($stream);
    return $ok;
}

/**
 * Avisa a info@ por SMTP (si hay contraseña en la configuración) o con mail().
 * $replyTo debe venir ya validado como correo.
 */
function notify_team(array $config, string $title, string $text, string $replyTo): bool {
    $to = $config['notify_to'] ?? 'info@procodedev.com';
    $smtp = !empty($config['smtp_user']) && !empty($config['smtp_pass']);
    $from = $config['mail_from'] ?? ($smtp ? $config['smtp_user'] : 'info@procodedev.com');
    $subject = '=?UTF-8?B?' . base64_encode($title) . '?=';
    if ($smtp && send_smtp($config, $from, $to, $subject, $text, $replyTo)) return true;
    $headers = "From: ProCode web <$from>\r\nContent-Type: text/plain; charset=utf-8";
    if ($replyTo !== '') $headers .= "\r\nReply-To: $replyTo";
    $ok = @mail($to, $subject, $text, $headers);
    if (!$ok) error_log("diagnostico: no salió el correo «{$title}»");
    return $ok;
}

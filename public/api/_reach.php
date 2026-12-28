<?php
/*
  Guarda el diagnóstico en Hostinger Reach con la API (token en
  private/procode-leads-config.php). Cada respuesta va a un campo propio del
  contacto; la nota de Reach solo admite 75 caracteres. Los campos se crean
  solos la primera vez. Solo define funciones.
*/
declare(strict_types=1);

function reach_call(array $config, string $method, string $path, ?array $body = null): array {
    $base = $config['reach_api'] ?? 'https://developers.hostinger.com/api/reach/v1';
    $profile = $config['reach_profile'] ?? 'b3eb2af2-f69b-11f0-9166-42010a7501e7';
    $ch = curl_init("$base/profiles/$profile$path");
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['reach_token'], 'Content-Type: application/json', 'Accept: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 6,
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE));
    if (PHP_OS_FAMILY === 'Windows' && defined('CURLSSLOPT_NATIVE_CA')) curl_setopt($ch, CURLOPT_SSL_OPTIONS, CURLSSLOPT_NATIVE_CA);
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $ok = $code >= 200 && $code < 300;
    if (!$ok) error_log("diagnostico: Reach $method " . explode('?', $path)[0] . " respondió $code " . substr((string) $res, 0, 200));
    return ['ok' => $ok, 'body' => json_decode((string) $res, true) ?: []];
}

/** Etiqueta → uuid de cada campo; crea los que falten y los recuerda. */
function reach_fields(array $config, array $labels, string $cacheFile): array {
    $map = is_file($cacheFile) ? (json_decode((string) file_get_contents($cacheFile), true) ?: []) : [];
    if (!array_diff($labels, array_keys($map))) return $map;
    $list = reach_call($config, 'GET', '/contacts/fields');
    if (!$list['ok']) return $map;
    $map = [];
    foreach ($list['body']['data'] ?? $list['body'] as $f) {
        if (isset($f['label'], $f['uuid'])) $map[$f['label']] = $f['uuid'];
    }
    foreach (array_diff($labels, array_keys($map)) as $label) {
        $new = reach_call($config, 'POST', '/contacts/fields', ['type' => 'text', 'label' => $label]);
        $uuid = $new['body']['uuid'] ?? $new['body']['data']['uuid'] ?? '';
        if ($uuid !== '') $map[$label] = $uuid;
    }
    @file_put_contents($cacheFile, json_encode($map, JSON_UNESCAPED_UNICODE), LOCK_EX);
    return $map;
}

/** Crea el contacto o actualiza el que ya exista con ese correo o teléfono. */
function reach_sync(array $config, array $lead, string $dir): bool {
    if (empty($config['reach_token']) || !function_exists('curl_init')) return false;
    $answers = $lead['respuestas'];
    $follow = '';
    foreach ($answers as $q => $a) {
        if ($q !== 'objetivo' && $q !== 'comentario' && $a !== '') $follow = "$q $a";
    }
    $values = [
        'Negocio' => $lead['negocio'],
        'Canal preferido' => $lead['medio'] === 'email' ? 'Correo' : 'WhatsApp',
        'Giro' => $lead['giro'],
        'Tiene página' => $lead['pagina_actual'],
        'Página web' => $lead['url'],
        'Objetivo' => $answers['objetivo'] ?? '',
        'Seguimiento' => $follow,
        'Comentario' => $answers['comentario'] ?? '',
        'Recomendación' => $lead['servicio_interes'],
        'Origen' => implode(' / ', array_filter([$lead['origen']['session']['source'] ?? '', $lead['origen']['session']['medium'] ?? '', $lead['origen']['session']['campaign'] ?? ''])),
        'Folio' => $lead['id'],
    ];
    $map = reach_fields($config, array_keys($values), "$dir/reach-fields.json");
    $fields = [];
    foreach ($values as $label => $value) {
        if ($value !== '' && isset($map[$label])) $fields[] = ['uuid' => $map[$label], 'value' => $value];
    }
    $data = ['name' => $lead['nombre'], 'note' => mb_substr("Diagnóstico web {$lead['id']} · {$lead['negocio']}", 0, 75), 'fields' => $fields];
    if ($lead['medio'] === 'email') {
        $data['email'] = $lead['contacto'];
        $search = $lead['contacto'];
    } else {
        $digits = preg_replace('/\D/', '', $lead['contacto']);
        if (strlen($digits) === 10) $digits = '52' . $digits; // México por defecto
        $data['phone'] = "+$digits";
        $search = substr($digits, -10);
    }
    $find = function () use ($config, $search, $lead): string {
        $res = reach_call($config, 'GET', '/contacts?search=' . rawurlencode($search));
        foreach ($res['body']['data'] ?? [] as $c) {
            $same = $lead['medio'] === 'email'
                ? strtolower($c['email'] ?? '') === $lead['contacto']
                : substr(preg_replace('/\D/', '', (string) ($c['phone'] ?? '')), -10) === $search;
            if ($same) return (string) $c['uuid'];
        }
        return '';
    };
    $uuid = $find();
    if ($uuid === '') {
        if (reach_call($config, 'POST', '/contacts', $data)['ok']) return true;
        $uuid = $find(); // otro proceso (el formulario de Reach) pudo crearlo
        if ($uuid === '') return false;
    }
    unset($data['email'], $data['phone']);
    return reach_call($config, 'PATCH', "/contacts/$uuid", $data)['ok'];
}

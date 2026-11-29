<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

function respond(int $status, string $message, ?bool $ready = null): void
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) {
        header('Content-Type: application/json; charset=UTF-8');
        $response = ['message' => $message];
        if ($ready !== null) {
            $response['ready'] = $ready;
        }
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
    } else {
        header('Content-Type: text/html; charset=UTF-8');
        echo '<!doctype html><html lang="tr"><meta charset="UTF-8">'
            . '<meta name="viewport" content="width=device-width, initial-scale=1">'
            . '<title>İletişim | Antik Bilge</title><main><h1>İletişim</h1><p>'
            . htmlspecialchars($message, ENT_QUOTES, 'UTF-8')
            . '</p><p><a href="/iletisim">İletişim sayfasına dön</a></p></main></html>';
    }
    exit;
}

function field(string $name): string
{
    return is_string($_POST[$name] ?? null) ? trim($_POST[$name]) : '';
}

function validText(string $value, int $maxLength): bool
{
    return $value !== '' && preg_match('/\A.{1,' . $maxLength . '}\z/su', $value) === 1;
}

function readMailPassword(string $directory): string
{
    $file = $directory . DIRECTORY_SEPARATOR . 'smtp-password.txt';
    $secret = @is_readable($file) ? @file_get_contents($file, false, null, 0, 1025) : false;
    $password = is_string($secret) ? rtrim(preg_replace('/^\xEF\xBB\xBF/', '', $secret), "\r\n") : '';
    if ($password === '' || strlen($password) > 1024 || preg_match('/[\r\n\x00]/', $password)) {
        return '';
    }
    return $password;
}

function reserveSubmission(string $path, string $visitor): bool
{
    $file = @fopen($path, 'c+b');
    if ($file === false) {
        throw new RuntimeException('Contact rate file unavailable');
    }

    try {
        if (!flock($file, LOCK_EX)) {
            throw new RuntimeException('Contact rate file cannot be locked');
        }
        $now = time();
        $data = json_decode((string) stream_get_contents($file, 16384), true);
        if (!is_array($data) || !isset($data['start'], $data['total'], $data['visitors'])
            || $data['start'] <= $now - 600 || !is_array($data['visitors'])) {
            $data = ['start' => $now, 'total' => 0, 'visitors' => []];
        }
        if ($data['total'] >= 25 || ($data['visitors'][$visitor] ?? 0) >= 4) {
            return false;
        }
        $data['total']++;
        $data['visitors'][$visitor] = ($data['visitors'][$visitor] ?? 0) + 1;
        $encoded = json_encode($data);
        if ($encoded === false || !rewind($file) || !ftruncate($file, 0)
            || fwrite($file, $encoded) !== strlen($encoded) || !fflush($file)) {
            throw new RuntimeException('Contact rate file could not be saved');
        }
        return true;
    } finally {
        fclose($file);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
$privateDirectory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'antikbilge-contact';
$rateFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'tmp' . DIRECTORY_SEPARATOR . 'antikbilge-contact-submissions.json';
if ($method === 'GET') {
    if (!extension_loaded('openssl')) {
        respond(200, 'Doğrudan gönderim kullanılamıyor. Durum: AB-TLS.', false);
    }
    if (readMailPassword($privateDirectory) === '') {
        respond(200, 'Doğrudan gönderim kullanılamıyor. Durum: AB-POSTA.', false);
    }
    $rateHandle = @fopen($rateFile, 'c+b');
    if ($rateHandle === false) {
        respond(200, 'Doğrudan gönderim kullanılamıyor. Durum: AB-DIZIN.', false);
    }
    fclose($rateHandle);
    respond(200, 'Antik Bilge iletişim formu gönderime hazır.', true);
}
if ($method !== 'POST') {
    header('Allow: GET, POST');
    respond(405, 'Bu adres yalnızca iletişim formu üzerinden kullanılır.');
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (($origin !== '' && $origin !== 'https://antikbilge.com')
    || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    respond(403, 'Formu Antik Bilge iletişim sayfasından açıp tekrar deneyin.');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) {
    respond(413, 'Mesaj çok uzun. Lütfen kısaltıp tekrar deneyin.');
}
if (strpos(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/x-www-form-urlencoded') !== 0) {
    respond(415, 'Formu Antik Bilge iletişim sayfasından açıp tekrar deneyin.');
}
if (!isset($_POST['website']) || !is_string($_POST['website']) || $_POST['website'] !== '') {
    respond(422, 'Form doğrulanamadı. Sayfayı yenileyip tekrar deneyin.');
}

$name = field('name');
$email = field('email');
$message = field('message');
if (!validText($name, 120) || preg_match('/[\x00-\x1F\x7F]/', $name)
    || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) || !validText($message, 1600)
    || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $message)) {
    respond(422, 'Adınızı, geçerli bir e-posta adresini ve mesajınızı kontrol edin.');
}

$password = readMailPassword($privateDirectory);
if ($password === '') {
    respond(503, 'Form şu anda gönderim yapamıyor. İletişim sayfamızdaki e-posta adresini kullanabilirsiniz.');
}

try {
    $visitor = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $password);
    if (!reserveSubmission($rateFile, $visitor)) {
        header('Retry-After: 600');
        respond(429, 'Kısa sürede çok fazla gönderim denendi. Lütfen birkaç dakika sonra tekrar deneyin.');
    }

    require_once __DIR__ . '/vendor/phpmailer/src/Exception.php';
    require_once __DIR__ . '/vendor/phpmailer/src/SMTP.php';
    require_once __DIR__ . '/vendor/phpmailer/src/PHPMailer.php';

    $mailer = new PHPMailer(true);
    $mailer->isSMTP();
    $mailer->Host = 'antikbilge.com';
    $mailer->Port = 465;
    $mailer->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mailer->SMTPAuth = true;
    $mailer->Username = 'form@antikbilge.com';
    $mailer->Password = $password;
    $mailer->Timeout = 12;
    $mailer->CharSet = PHPMailer::CHARSET_UTF8;
    $mailer->setFrom('form@antikbilge.com', 'Antik Bilge İletişim');
    $mailer->addAddress('antikbilge.co@gmail.com');
    $mailer->addReplyTo($email, $name);
    $mailer->Subject = 'Antik Bilge iletişim formu';
    $mailer->Body = "Ad: {$name}\nE-posta: {$email}\n\n{$message}";
    $mailer->send();
} catch (Throwable $error) {
    error_log('Antik Bilge contact form delivery failed (' . get_class($error) . ').');
    respond(503, 'Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.');
}

respond(200, 'Mesajınız gönderildi. Teşekkür ederiz.');

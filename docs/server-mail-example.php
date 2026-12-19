<?php
/**
 * Reference server-side PHPMailer handler (DO NOT place inside public/ static assets).
 * Configure credentials strictly via server environment variables.
 */
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/vendor/autoload.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    $name       = htmlspecialchars(trim($_POST['username'] ?? ''), ENT_QUOTES, 'UTF-8');
    $fromEmail  = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
    $phone      = htmlspecialchars(trim($_POST['phone'] ?? ''), ENT_QUOTES, 'UTF-8');
    $subject    = htmlspecialchars(trim($_POST['subject'] ?? 'Website Inquiry'), ENT_QUOTES, 'UTF-8');
    $message    = nl2br(htmlspecialchars(trim($_POST['message'] ?? ''), ENT_QUOTES, 'UTF-8'));

    if (!$fromEmail || $name === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid input.']);
        exit;
    }

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = getenv('SMTP_HOST') ?: '';
        $mail->SMTPAuth   = true;
        $mail->Username   = getenv('SMTP_USER') ?: '';
        $mail->Password   = getenv('SMTP_PASS') ?: '';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = (int) (getenv('SMTP_PORT') ?: 465);

        $recipient = getenv('MAIL_TO') ?: 'info@flamingoaura.com';
        $mail->setFrom(getenv('MAIL_FROM') ?: $recipient, 'Flamingo Aura');
        $mail->addAddress($recipient);
        $mail->addReplyTo($fromEmail, $name);

        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = "Name: {$name}<br>Phone: {$phone}<br>Email: {$fromEmail}<br><br>{$message}";
        $mail->send();

        echo json_encode(['success' => true, 'message' => 'Message Sent Successfully!']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Message could not be sent.']);
    }
}

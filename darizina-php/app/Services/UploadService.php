<?php
declare(strict_types=1);

namespace DariZina\Services;

use RuntimeException;

final class UploadService
{
    private const ALLOWED_MIME = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    public function storeImage(array $file, string $uploadDir, string $subFolder = 'products', int $maxBytes = 5_242_880): string
    {
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            throw new RuntimeException('File upload failed.');
        }
        if ((int) ($file['size'] ?? 0) > $maxBytes) {
            throw new RuntimeException('Image exceeds the 5 MB upload limit.');
        }

        $tmp = (string) $file['tmp_name'];
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmp) ?: '';

        if (!isset(self::ALLOWED_MIME[$mime])) {
            throw new RuntimeException('Only JPEG, PNG, and WebP images are permitted.');
        }

        // Verify valid image binary header
        if (@getimagesize($tmp) === false) {
            throw new RuntimeException('Invalid image content.');
        }

        $ext = self::ALLOWED_MIME[$mime];
        $safeFolder = preg_replace('/[^a-z0-9_-]/', '', strtolower($subFolder)) ?: 'products';
        $targetDir = rtrim($uploadDir, '/') . '/' . $safeFolder;
        if (!is_dir($targetDir) && !mkdir($targetDir, 0750, true) && !is_dir($targetDir)) {
            throw new RuntimeException('Unable to create upload folder.');
        }

        $filename = date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
        $dest = $targetDir . '/' . $filename;

        if (!move_uploaded_file($tmp, $dest)) {
            throw new RuntimeException('Could not save uploaded file.');
        }
        @chmod($dest, 0640);

        return '/uploads/' . $safeFolder . '/' . $filename;
    }
}

<?php
declare(strict_types=1);

namespace DariZina\Services;

use RuntimeException;
use ZipArchive;

final class UpdateService
{
    private const PROTECTED_PATHS = [
        'config/database.php',
        'public/uploads/',
        'storage/',
    ];

    public function inspectPackage(string $zipPath): array
    {
        if (!class_exists(ZipArchive::class)) {
            throw new RuntimeException('PHP zip extension is required for in-app updates.');
        }

        $zip = new ZipArchive();
        if ($zip->open($zipPath) !== true) {
            throw new RuntimeException('Unable to open update archive.');
        }

        $manifestRaw = $zip->getFromName('manifest.json');
        if ($manifestRaw === false) {
            $zip->close();
            throw new RuntimeException('Update package is missing manifest.json.');
        }

        $manifest = json_decode($manifestRaw, true);
        if (!is_array($manifest) || empty($manifest['version']) || empty($manifest['min_php'])) {
            $zip->close();
            throw new RuntimeException('Invalid update manifest format.');
        }

        if (version_compare(PHP_VERSION, (string) $manifest['min_php'], '<')) {
            $zip->close();
            throw new RuntimeException('Hosting PHP version does not meet update requirement.');
        }

        $unsafeEntries = [];
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $entry = (string) $zip->getNameIndex($i);
            if (str_contains($entry, '..') || str_starts_with($entry, '/')) {
                $unsafeEntries[] = $entry;
            }
            foreach (self::PROTECTED_PATHS as $protected) {
                if (str_starts_with($entry, $protected)) {
                    $unsafeEntries[] = $entry . ' (protected)';
                }
            }
        }
        $zip->close();

        if ($unsafeEntries !== []) {
            throw new RuntimeException('Update package rejected: unsafe or protected path detected.');
        }

        return $manifest;
    }
}

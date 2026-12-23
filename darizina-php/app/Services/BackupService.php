<?php
declare(strict_types=1);

namespace DariZina\Services;

use DariZina\Core\Database;
use PDO;
use RuntimeException;

final class BackupService
{
    public function createDatabaseBackup(string $backupDir, ?int $userId = null): array
    {
        if (!is_dir($backupDir) && !mkdir($backupDir, 0750, true) && !is_dir($backupDir)) {
            throw new RuntimeException('Backup directory is not writable.');
        }

        $pdo = Database::get();
        $filename = 'darizina_db_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.sql';
        $fullPath = rtrim($backupDir, '/') . '/' . $filename;

        $handle = fopen($fullPath, 'wb');
        if (!$handle) {
            throw new RuntimeException('Unable to open backup file for writing.');
        }

        fwrite($handle, "-- DariZina Database Backup\n-- Generated: " . date('c') . "\nSET FOREIGN_KEY_CHECKS = 0;\n\n");

        $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        foreach ($tables as $table) {
            $safeTable = str_replace('`', '``', (string) $table);
            $create = $pdo->query("SHOW CREATE TABLE `{$safeTable}`")->fetch(PDO::FETCH_NUM);
            fwrite($handle, "DROP TABLE IF EXISTS `{$safeTable}`;\n" . $create[1] . ";\n\n");

            $rows = $pdo->query("SELECT * FROM `{$safeTable}`");
            while ($row = $rows->fetch(PDO::FETCH_ASSOC)) {
                $cols = array_map(static fn(string $c): string => '`' . str_replace('`', '``', $c) . '`', array_keys($row));
                $vals = array_map(static function ($v) use ($pdo): string {
                    if ($v === null) {
                        return 'NULL';
                    }
                    return $pdo->quote((string) $v);
                }, array_values($row));
                fwrite($handle, "INSERT INTO `{$safeTable}` (" . implode(',', $cols) . ') VALUES (' . implode(',', $vals) . ");\n");
            }
            fwrite($handle, "\n");
        }
        fwrite($handle, "SET FOREIGN_KEY_CHECKS = 1;\n");
        fclose($handle);
        @chmod($fullPath, 0640);

        $size = filesize($fullPath) ?: 0;
        $hash = hash_file('sha256', $fullPath) ?: '';

        $stmt = $pdo->prepare(
            'INSERT INTO backups (filename, backup_type, size_bytes, sha256_hash, created_by) VALUES (?, "database", ?, ?, ?)'
        );
        $stmt->execute([$filename, $size, $hash, $userId]);

        return [
            'filename' => $filename,
            'size_bytes' => $size,
            'sha256_hash' => $hash,
        ];
    }
}

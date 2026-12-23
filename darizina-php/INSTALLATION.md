# DariZina Installation Guide

## Server Requirements
- PHP **8.2 or higher** (tested against PHP 8.2, 8.3, 8.4 syntax rules)
- MySQL **8.0+** or MariaDB **10.6+** with **InnoDB** and `utf8mb4`
- Required PHP extensions: `pdo`, `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `json`
- Recommended: `gd` or `imagick`, `zip`
- Writable directories: `config/`, `storage/`, `storage/backups/`, `storage/logs/`, `storage/sessions/`, `public/uploads/`

## Preferred Deployment (DocumentRoot -> `/public`)
1. Upload and extract the ZIP into a directory outside the public web root (e.g. `/home/user/darizina`).
2. In cPanel / DirectAdmin / Apache VirtualHost, point your domain **DocumentRoot** to `/home/user/darizina/public`.
3. Open `https://yourdomain.com/install` in your browser and follow the 7-step wizard.
4. Confirm that `storage/installed.lock` exists after Step 7 — the installer automatically locks itself.

## Shared Hosting Fallback (Locked DocumentRoot)
If your hosting plan does not allow changing DocumentRoot:
- Keep the root `.htaccess` and `index.php` intact.
- Sensitive directories (`app/`, `config/`, `database/`, `storage/`, `templates/`, `languages/`, `updates/`) are blocked with HTTP 403.
- Verify manually that `https://yourdomain.com/config/database.php` returns **403 Forbidden**.

## Nginx Notes
Apache `.htaccess` files are ignored by Nginx. Add explicit `location ~ ^/(app|config|database|storage|templates|updates|languages)` rules returning `deny all;` and set `root /path/to/darizina/public;`.

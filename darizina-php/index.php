<?php
declare(strict_types=1);

/**
 * Fallback entry point for shared hosting where DocumentRoot cannot be changed to /public.
 * Preferred deployment: configure VirtualHost/cPanel DocumentRoot to /public directly.
 */
require __DIR__ . '/public/index.php';

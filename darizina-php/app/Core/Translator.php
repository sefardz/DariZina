<?php
declare(strict_types=1);

namespace DariZina\Core;

final class Translator
{
    private string $locale;
    /** @var array<string,string> */
    private array $dictionary = [];

    public function __construct(string $langDir, string $locale = 'fr')
    {
        $this->locale = in_array($locale, ['fr', 'ar'], true) ? $locale : 'fr';
        $file = rtrim($langDir, '/') . '/' . $this->locale . '.php';
        if (is_file($file)) {
            /** @var array<string,string> $loaded */
            $loaded = require $file;
            $this->dictionary = $loaded;
        }
    }

    public function locale(): string
    {
        return $this->locale;
    }

    public function direction(): string
    {
        return $this->locale === 'ar' ? 'rtl' : 'ltr';
    }

    public function get(string $key, array $replacements = []): string
    {
        $text = $this->dictionary[$key] ?? $key;
        foreach ($replacements as $k => $v) {
            $text = str_replace(':' . $k, (string) $v, $text);
        }
        return $text;
    }
}

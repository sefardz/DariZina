# Changelog

## 1.0.0 — Initial Commercial Release
- Complete 33-table MySQL InnoDB schema (`utf8mb4`, `DECIMAL(12,2)` monetary columns)
- All 58 Algerian wilayas with Home & Office delivery rates and sample communes
- Bilingual French (LTR) and Arabic (RTL) storefront and translation dictionaries
- Transactional guest COD checkout with idempotency protection and row-level stock locking
- Independent `/admin` entry point with Argon2id/Bcrypt password hashing and login rate limiting
- Pure-PHP SQL backup service with SHA-256 integrity hashing
- Self-locking 7-step browser installation wizard
- Hardened `.htaccess` rules for root, `public/`, `config/`, `storage/`, and `public/uploads/`

-- ============================================================================
-- DariZina — Initial Roles, Granular Permissions, Settings & Optional Demo Data
-- ============================================================================

INSERT INTO `admin_roles` (`slug`, `name_fr`, `name_ar`, `description`, `is_system`) VALUES
('super_admin', 'Super Administrateur', 'المدير العام', 'Full unrestricted access to all store modules and backups.', 1),
('admin', 'Administrateur', 'مدير', 'Store operations, catalog, orders, shipping, and settings.', 1),
('orders_manager', 'Responsable Commandes', 'مسؤول الطلبات', 'Manage COD orders, confirmations, invoices, and customers.', 1),
('products_manager', 'Responsable Produits', 'مسؤول المنتجات', 'Manage catalog, bilingual translations, categories, and media.', 1),
('inventory_manager', 'Responsable Stock', 'مسؤول المخزون', 'Stock adjustments, low-stock alerts, and movement history.', 1),
('support', 'Support Client', 'خدمة الزبائن', 'Order tracking assistance and review moderation.', 1),
('reports_viewer', 'Lecteur Rapports', 'مشاهد التقارير', 'Read-only access to sales analytics and CSV exports.', 1)
ON DUPLICATE KEY UPDATE `name_fr` = VALUES(`name_fr`);

INSERT INTO `permissions` (`slug`, `module`, `label_fr`, `label_ar`) VALUES
('dashboard.view', 'dashboard', 'Voir le tableau de bord', 'عرض لوحة التحكم'),
('products.view', 'products', 'Voir les produits', 'عرض المنتجات'),
('products.manage', 'products', 'Gérer les produits', 'إدارة المنتجات'),
('inventory.manage', 'inventory', 'Gérer le stock', 'إدارة المخزون'),
('orders.view', 'orders', 'Voir les commandes', 'عرض الطلبات'),
('orders.manage', 'orders', 'Traiter les commandes', 'معالجة الطلبات'),
('customers.view', 'customers', 'Voir les clients', 'عرض الزبائن'),
('coupons.manage', 'marketing', 'Gérer les coupons', 'إدارة القسائم'),
('reviews.moderate', 'reviews', 'Modérer les avis', 'مراجعة التقييمات'),
('shipping.manage', 'shipping', 'Gérer les wilayas et tarifs', 'إدارة الولايات والأسعار'),
('reports.view', 'reports', 'Voir les rapports', 'عرض التقارير'),
('staff.manage', 'staff', 'Gérer le personnel et rôles', 'إدارة الفريق والأدوار'),
('settings.manage', 'settings', 'Paramètres & thème zellige', 'الإعدادات ونمط الزليج'),
('backups.manage', 'system', 'Sauvegardes et mises à jour', 'النسخ الاحتياطي والتحديثات'),
('logs.view', 'system', 'Voir le journal d''activité', 'عرض سجل النشاط')
ON DUPLICATE KEY UPDATE `label_fr` = VALUES(`label_fr`);

-- Grant all permissions to super_admin
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id FROM `admin_roles` r CROSS JOIN `permissions` p WHERE r.slug = 'super_admin';

-- Default application settings
INSERT INTO `settings` (`setting_key`, `setting_group`, `setting_value`, `value_type`, `is_public`) VALUES
('app_version', 'system', '1.0.0', 'string', 0),
('store_name', 'general', 'DariZina', 'string', 1),
('default_locale', 'general', 'fr', 'string', 1),
('currency', 'general', 'DZD', 'string', 1),
('theme_default', 'theme', 'light', 'string', 1),
('zellige_enabled', 'theme', '1', 'bool', 1),
('zellige_pattern', 'theme', 'tlemcen_star', 'string', 1),
('zellige_opacity', 'theme', '0.07', 'float', 1),
('zellige_scale', 'theme', '72', 'int', 1),
('stock_reduction_policy', 'inventory', 'on_order_created', 'string', 0),
('allow_overselling', 'inventory', '0', 'bool', 0),
('free_shipping_global', 'shipping', '12000', 'float', 1)
ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`);

INSERT INTO `homepage_sections` (`section_key`, `title_fr`, `title_ar`, `zellige_pattern`, `zellige_opacity`, `sort_order`, `is_enabled`) VALUES
('hero', 'L''Art de la Maison Algérienne', 'فن الديكور الجزائري الأصيل', 'tlemcen_star', 0.08, 1, 1),
('categories', 'Collections', 'التصنيفات', 'none', 0.00, 2, 1),
('featured', 'Sélection Signature', 'إبداعات داري زينة المختارة', 'maghrebi_diamond', 0.04, 3, 1),
('heritage', 'Héritage & Savoir-Faire', 'التراث والحرفية الأصيلة', 'andalus_scallop', 0.07, 4, 1)
ON DUPLICATE KEY UPDATE `title_fr` = VALUES(`title_fr`);

-- Optional sample categories (can be removed from admin)
INSERT INTO `categories` (`slug`, `sort_order`, `is_active`) VALUES
('mabkhara', 1, 1),
('bakhoor', 2, 1),
('ceramics', 3, 1),
('lanterns', 4, 1),
('gifts', 5, 1)
ON DUPLICATE KEY UPDATE `sort_order` = VALUES(`sort_order`);

INSERT INTO `category_translations` (`category_id`, `locale`, `name`, `description`)
SELECT id, 'fr', 'Mabkhara & Brûleurs', 'Encensoirs artisanaux en laiton et céramique.' FROM `categories` WHERE slug = 'mabkhara'
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);
INSERT INTO `category_translations` (`category_id`, `locale`, `name`, `description`)
SELECT id, 'ar', 'مباخر تقليدية', 'مباخر نحاسية وخزفية مصنوعة يدوياً.' FROM `categories` WHERE slug = 'mabkhara'
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);
INSERT INTO `category_translations` (`category_id`, `locale`, `name`, `description`)
SELECT id, 'fr', 'Bakhoor & Oud', 'Bois d''agar et encens parfumés.' FROM `categories` WHERE slug = 'bakhoor'
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);
INSERT INTO `category_translations` (`category_id`, `locale`, `name`, `description`)
SELECT id, 'ar', 'بخور وعود', 'عود طبيعي وبخور فاخر للبيت.' FROM `categories` WHERE slug = 'bakhoor'
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

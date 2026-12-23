# DariZina Administration Guide

## Accessing the Dashboard
Navigate to `/admin` and sign in with the Super Administrator account created during installation.

## Roles & Permissions
Seven initial roles are seeded:
1. Super Administrateur (`super_admin`)
2. Administrateur (`admin`)
3. Responsable Commandes (`orders_manager`)
4. Responsable Produits (`products_manager`)
5. Responsable Stock (`inventory_manager`)
6. Support Client (`support`)
7. Lecteur Rapports (`reports_viewer`)

## Backups & Restores
Use `BackupService` inside the admin panel to export a SHA-256 verified SQL dump saved inside `storage/backups/` (blocked from public HTTP access). Always create a backup before applying any ZIP update package.

## Safe Updates
Update packages never overwrite `config/database.php`, `public/uploads/`, or existing customer orders.

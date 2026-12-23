import { Check, Lock } from 'lucide-react';
import { useState } from 'react';
import type { Locale } from '../types/darizina';

interface InstallerWizardProps {
  locale: Locale;
  onFinishToAdmin: () => void;
}

const STEPS = [
  { id: 1, fr: 'Bienvenue', ar: 'مرحباً' },
  { id: 2, fr: 'Environnement PHP', ar: 'فحص الخادم' },
  { id: 3, fr: 'Base MySQL', ar: 'قاعدة البيانات' },
  { id: 4, fr: 'Tables & 58 wilayas', ar: 'إنشاء الجداول' },
  { id: 5, fr: 'Super Admin', ar: 'حساب المدير' },
  { id: 6, fr: 'Boutique DZD', ar: 'إعداد المتجر' },
  { id: 7, fr: 'Verrouillage', ar: 'إتمام التثبيت' },
];

export function InstallerWizard({ locale, onFinishToAdmin }: InstallerWizardProps) {
  const [step, setStep] = useState(1);
  const [dbHost, setDbHost] = useState('127.0.0.1');
  const [dbName, setDbName] = useState('darizina_client_01');
  const [dbUser, setDbUser] = useState('dz_user');
  const [adminEmail, setAdminEmail] = useState('admin@votreboutique.dz');
  const [storeName, setStoreName] = useState('DariZina');

  return (
    <section className="mx-auto max-w-4xl px-6 py-14">
      <div className="mb-8">
        <p className="text-xs font-medium text-[#A5824B] dark:text-[#C9A86C]">
          installer/index.php · {locale === 'ar' ? 'معالج التثبيت المستقل عبر المتصفح' : 'Aperçu de l’assistant PHP 8.2+ sans terminal'}
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
          {locale === 'ar' ? 'تثبيت داري زينة في 7 خطوات' : 'Installation indépendante en 7 étapes'}
        </h1>
      </div>

      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              step === s.id
                ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                : step > s.id
                ? 'bg-[#F2EDE3] text-[#0D2F26] dark:bg-[#162C25] dark:text-[#C9A86C]'
                : 'border border-[#0D2F26]/10 text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]'
            }`}
          >
            <span className="font-mono">{s.id}</span>
            <span>{locale === 'ar' ? s.ar : s.fr}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#0D2F26]/10 bg-white p-6 lg:p-8 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">1. Bienvenue sur DariZina</h2>
            <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
              Chaque installation utilise sa propre base de données MySQL indépendante. Aucun Node.js, npm, Composer ou accès SSH n’est requis sur l’hébergement du client.
            </p>
            <button type="button" onClick={() => setStep(2)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Vérifier l’environnement
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">2. Validation de l’environnement</h2>
            <div className="divide-y divide-[#0D2F26]/8 text-sm dark:divide-[#C9A86C]/12">
              {[
                ['PHP >= 8.2.0 (compatible 8.2 / 8.3 / 8.4)', 'OK'],
                ['PDO & pdo_mysql (InnoDB utf8mb4)', 'OK'],
                ['Extensions mbstring, openssl, fileinfo', 'OK'],
                ['Dossiers inscriptibles (config/, storage/, public/uploads/)', 'OK'],
                ['Composer / Node.js requis', 'Non requis'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-3">
                  <span>{k}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" /> {v}
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setStep(3)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Continuer
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">3. Base de données MySQL indépendante</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium">
                Hôte MySQL
                <input value={dbHost} onChange={(e) => setDbHost(e.target.value)} className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm font-mono dark:border-[#C9A86C]/20" />
              </label>
              <label className="text-xs font-medium">
                Nom de la base client
                <input value={dbName} onChange={(e) => setDbName(e.target.value)} className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm font-mono dark:border-[#C9A86C]/20" />
              </label>
              <label className="text-xs font-medium">
                Utilisateur
                <input value={dbUser} onChange={(e) => setDbUser(e.target.value)} className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm font-mono dark:border-[#C9A86C]/20" />
              </label>
              <label className="text-xs font-medium">
                Mot de passe
                <input type="password" defaultValue="••••••••••••" className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
              </label>
            </div>
            <button type="button" onClick={() => setStep(4)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Tester la connexion & importer
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">4. Création du schéma InnoDB</h2>
            <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
              Exécute <code className="font-mono text-xs">001_initial_schema.sql</code> (33 tables), <code className="font-mono text-xs">001_wilayas_58.sql</code> (58 wilayas algériennes + tarifs) et <code className="font-mono text-xs">002_initial_roles_and_settings.sql</code> (7 rôles RBAC).
            </p>
            <button type="button" onClick={() => setStep(5)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Créer le Super Administrateur
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">5. Compte Super Administrateur</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium">
                Email administrateur
                <input value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
              </label>
              <label className="text-xs font-medium">
                Hash utilisé
                <input readOnly value="Argon2id / Bcrypt (cost 12)" className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-[#F2EDE3] px-3 py-2 text-sm font-mono dark:border-[#C9A86C]/20 dark:bg-[#162C25]" />
              </label>
            </div>
            <button type="button" onClick={() => setStep(6)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Configurer la boutique
            </button>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">6. Configuration boutique</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium">
                Nom de la boutique
                <input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
              </label>
              <label className="text-xs font-medium">
                Devise par défaut
                <input readOnly value="DZD (Dinar algérien)" className="mt-1 w-full rounded-lg border border-[#0D2F26]/15 bg-[#F2EDE3] px-3 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#162C25]" />
              </label>
            </div>
            <button type="button" onClick={() => setStep(7)} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Verrouiller l’installeur
            </button>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <Lock className="h-5 w-5" />
              <span className="font-semibold">Installation verrouillée via storage/installed.lock</span>
            </div>
            <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
              Le fichier protégé <code className="font-mono text-xs">config/database.php</code> est créé avec droits <code className="font-mono text-xs">0640</code>. Tout accès ultérieur à <code className="font-mono text-xs">/install</code> renvoie HTTP 403.
            </p>
            <button type="button" onClick={onFinishToAdmin} className="rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
              Ouvrir le tableau de bord /admin
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

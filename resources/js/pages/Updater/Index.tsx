import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { SetupLoadingOverlay } from '@/components/LoadingAnimation';
import {
    AlertTriangle,
    ArrowRight,
    Box,
    CheckCircle2,
    Database,
    RefreshCw,
    ShieldCheck,
} from 'lucide-react';

interface Props {
    hasUpdates: boolean;
    pendingMigrations: string[];
}

export default function UpdaterIndex({ hasUpdates, pendingMigrations }: Props) {
    const { t } = useTranslation();
    const [updating, setUpdating] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [error, setError] = useState('');

    const runUpdate = async () => {
        setUpdating(true);
        setError('');

        try {
            const response = await axios.post(route('updater.update'));

            if (response.data.success) {
                setCompleted(true);
                setTimeout(() => {
                    window.location.href = route('dashboard');
                }, 2000);
            } else {
                setError(response.data.message);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Update failed');
        } finally {
            setUpdating(false);
        }
    };

    return (
        <>
            <Head title={t('System Updater')} />

            {updating && (
                <SetupLoadingOverlay
                    title={t('Installing System Update...')}
                    description={t('Applying pending database migrations safely.')}
                    steps={[
                        t('Checking pending migrations...'),
                        t('Updating database schema...'),
                        t('Finalizing system update...'),
                    ]}
                />
            )}

            <div className="min-h-screen bg-[#e6e4e6]/55 text-[#2f3035] flex flex-col">
                {/* White-Label Top Bar */}
                <header className="bg-[#fdfcfc] border-b border-[#e6e4e6]">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-[#f87941] flex items-center justify-center text-[#fdfcfc] shadow-sm">
                                <Box className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="font-bold text-base tracking-tight text-[#2f3035] block leading-none">
                                    {t('System Updater')}
                                </span>
                                <span className="text-xs text-[#6f7075] mt-0.5 block">
                                    {t('Application Maintenance')}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 rounded-full bg-[#f9b095]/20 border border-[#f9b095]/60 px-3 py-1.5 text-xs font-semibold text-[#2f3035]">
                            <ShieldCheck className="h-4 w-4 text-[#f87941]" />
                            <span>{t('Safe Migration Runner')}</span>
                        </div>
                    </div>
                </header>

                {/* Main Card */}
                <main className="flex-1 flex items-start sm:items-center justify-center py-8 sm:py-12 px-4 sm:px-6">
                    <div className="w-full max-w-3xl bg-[#fdfcfc] border border-[#e6e4e6] rounded-2xl shadow-sm overflow-hidden animate-setup-enter">
                        {/* Charcoal Banner Header */}
                        <div className="bg-[#2f3035] text-[#fdfcfc] px-6 sm:px-8 py-6 flex items-center justify-between gap-4">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#f9b095]">
                                    {t('Database & Version Check')}
                                </span>
                                <h1 className="text-xl sm:text-2xl font-bold mt-1">
                                    {t('System Updater')}
                                </h1>
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                                <RefreshCw className={`h-5 w-5 text-[#f87941] ${updating ? 'animate-spin' : ''}`} />
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-6 sm:p-8 space-y-6">
                            {error && (
                                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                                    <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            )}

                            {completed && (
                                <div className="p-5 bg-green-50 border border-green-200 rounded-xl flex items-center gap-4 animate-setup-enter">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-base font-semibold text-green-900">
                                            {t('System updated successfully!')}
                                        </p>
                                        <p className="text-sm text-green-700 mt-0.5">
                                            {t('Redirecting to dashboard...')}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!hasUpdates && !completed ? (
                                <div className="text-center py-8 px-4">
                                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 border border-green-200 text-green-600">
                                        <CheckCircle2 className="h-8 w-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-[#2f3035] mb-1.5">
                                        {t('System is up to date')}
                                    </h3>
                                    <p className="text-sm text-[#6f7075] max-w-md mx-auto">
                                        {t('No pending migrations found. Your system is running the latest version.')}
                                    </p>
                                </div>
                            ) : !completed ? (
                                <>
                                    <div>
                                        <div className="flex items-center justify-between gap-3 mb-3">
                                            <div>
                                                <h3 className="text-base font-bold text-[#2f3035]">
                                                    {t('Pending Updates')}
                                                </h3>
                                                <p className="text-sm text-[#6f7075] mt-0.5">
                                                    {t('The following database migrations are pending and need to be executed:')}
                                                </p>
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f9b095]/25 border border-[#f9b095] px-3 py-1 text-xs font-semibold text-[#2f3035] shrink-0">
                                                <Database className="h-3.5 w-3.5 text-[#f87941]" />
                                                {pendingMigrations.length} {t('Pending')}
                                            </span>
                                        </div>

                                        <div className="rounded-xl border border-[#e6e4e6] bg-[#e6e4e6]/25 overflow-hidden">
                                            <div className="px-4 py-2.5 bg-[#e6e4e6]/50 border-b border-[#e6e4e6] text-xs font-semibold uppercase tracking-wider text-[#2f3035]">
                                                {t('Migrations to run')} ({pendingMigrations.length})
                                            </div>
                                            <div className="max-h-48 overflow-y-auto divide-y divide-[#e6e4e6] bg-[#fdfcfc]">
                                                {pendingMigrations.map((migration, index) => (
                                                    <div key={index} className="px-4 py-2.5 flex items-center gap-3 text-xs sm:text-sm">
                                                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#e6e4e6]/60 text-[#2f3035] font-mono text-xs shrink-0">
                                                            {index + 1}
                                                        </span>
                                                        <span className="font-mono text-[#2f3035] truncate">{migration}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-[#f9b095]/20 border border-[#f9b095] rounded-xl p-4">
                                        <div className="flex items-center gap-2 font-semibold text-sm text-[#2f3035] mb-2">
                                            <AlertTriangle className="h-4 w-4 text-[#f87941]" />
                                            <h4>{t('Important Notice')}:</h4>
                                        </div>
                                        <ul className="text-xs sm:text-sm text-[#6f7075] space-y-1.5">
                                            <li>• {t('Please backup your database before proceeding')}</li>
                                            <li>• {t('The update process may take a few minutes')}</li>
                                            <li>• {t('Do not close this page during the update')}</li>
                                        </ul>
                                    </div>
                                </>
                            ) : null}
                        </div>

                        {/* Footer */}
                        <div className="px-6 sm:px-8 py-4 bg-[#e6e4e6]/30 border-t border-[#e6e4e6] flex items-center justify-between gap-3">
                            <Link
                                href={route('dashboard')}
                                className="text-sm font-medium text-[#6f7075] hover:text-[#2f3035] transition-colors"
                            >
                                {t('Back to Dashboard')}
                            </Link>

                            <div className="flex items-center gap-3">
                                {hasUpdates && !completed && (
                                    <Button
                                        onClick={runUpdate}
                                        disabled={updating}
                                        className="bg-[#f87941] hover:bg-[#e0652f] text-[#fdfcfc] font-semibold px-5"
                                    >
                                        {updating ? t('Updating...') : t('Run Update')}
                                    </Button>
                                )}

                                {completed && (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors"
                                    >
                                        <span>{t('Continue to Dashboard')}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

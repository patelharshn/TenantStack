import { useState, Suspense } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { allSettingsItems } from '@/utils/settings';
import { getSettingsComponent } from '@/utils/settings-components';

export default function Settings() {
  const { t } = useTranslation();
  const { auth, globalSettings = {}, emailProviders = {}, cacheSize = '0.00' } = usePage().props as any;

  const sidebarNavItems = allSettingsItems();
  const [activeSection, setActiveSection] = useState(sidebarNavItems[0]?.href.replace('#', '') || '');

  const activeItem = sidebarNavItems.find(item => item.href.replace('#', '') === activeSection);
  const Component = activeItem ? getSettingsComponent(activeItem.component) : null;

  return (
    <AuthenticatedLayout
      breadcrumbs={[{ label: t('Settings') }]}
      pageTitle={t('Settings')}
    >
      <Head title={t('Settings')} />

      <div className="flex flex-col md:flex-row gap-6 md:gap-0">
        {/* Sidebar Navigation */}
        <aside className="md:w-64 flex-shrink-0">
          <nav className="flex flex-col gap-0.5 pr-4">
            {sidebarNavItems.map((item) => {
              const isActive = activeSection === item.href.replace('#', '');
              return (
                <button
                  key={item.href}
                  onClick={() => setActiveSection(item.href.replace('#', ''))}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors text-start whitespace-normal w-full',
                    isActive
                      ? 'font-semibold text-foreground bg-muted'
                      : 'font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  )}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {item.title}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 md:pl-8 w-full">
          <Suspense fallback={
            <div className="space-y-4">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-px w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          }>
            {Component && (
              <Component
                userSettings={globalSettings}
                auth={auth}
                emailProviders={emailProviders}
                cacheSize={cacheSize}
              />
            )}
          </Suspense>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}

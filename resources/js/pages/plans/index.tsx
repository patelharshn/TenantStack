import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, MoreVertical, Clock } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDate, formatAdminCurrency, formatStorage } from '@/utils/helpers';

interface Plan {
    id: number;
    name: string;
    description: string;
    number_of_users: number;
    status: boolean;
    free_plan: boolean;
    package_price_yearly: number;
    package_price_monthly: number;
    storage_limit: number;
    trial: boolean;
    trial_days: number;
    orders_count?: number;
    creator?: {
        name: string;
    };
}

interface Props {
    plans: Plan[];
    canCreate: boolean;
    bankTransferEnabled: string;
    bankTransferInstructions: string;
    userTrialInfo?: {
        is_trial_done: number;
    };
}

export default function PlansIndex({ plans, canCreate }: Props) {
    const { t } = useTranslation();
    const { auth } = usePage().props as any;
    const isCompanyUser = !auth.user?.roles?.includes('superadmin');

    useFlashMessages();
    const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null);
    const [pricingPeriod, setPricingPeriod] = useState<'monthly' | 'yearly'>('monthly');

    const handleDelete = (plan: Plan) => {
        setDeletingPlan(plan);
    };

    const confirmDelete = () => {
        if (deletingPlan) {
            router.delete(route('plans.destroy', deletingPlan.id));
            setDeletingPlan(null);
        }
    };

    // Superadmin sees every plan, company users see only enabled plans
    const activePlans = plans.filter(plan => (isCompanyUser ? plan.status : true));

    // Find the plan with the highest order count for "Most Popular" badge
    const mostPopularPlanId = activePlans.length > 0
        ? activePlans.reduce((prev, current) =>
            (current.orders_count || 0) > (prev.orders_count || 0) ? current : prev
          ).id
        : null;

    const routeExists = (name: string) => {
        try {
            return (route() as any).has(name);
        } catch {
            return false;
        }
    };

    const handleStartTrial = (plan: Plan) => {
        router.post(route('plans.start-trial', plan.id), {}, {
            preserveState: true,
            onSuccess: () => router.reload()
        });
    };

    const handleAssignFreePlan = (plan: Plan) => {
        router.post(route('plans.assign-free', plan.id), {
            duration: pricingPeriod === 'monthly' ? 'Month' : 'Year'
        }, {
            preserveState: true
        });
    };

    const canStartTrial = (plan: Plan) => {
        return isCompanyUser &&
               routeExists('plans.start-trial') &&
               plan.trial &&
               plan.trial_days > 0 &&
               auth.user?.is_trial_done === 0;
    };

    const isCurrentlySubscribed = (plan: Plan) => {
        if (!isCompanyUser || !auth.user?.active_plan) return false;
        const isTrialActive = auth.user?.is_trial_done === 2;
        return auth.user.active_plan === plan.id &&
               auth.user.plan_expire_date &&
               new Date(auth.user.plan_expire_date) > new Date() &&
               !isTrialActive;
    };

    const subscribeButton = (plan: Plan) => {
        if (!routeExists('plans.subscribe')) return null;
        return (
            <Button
                className="w-full"
                size="sm"
                onClick={() => plan.free_plan && routeExists('plans.assign-free')
                    ? handleAssignFreePlan(plan)
                    : router.visit(route('plans.subscribe', plan.id))}
            >
                {t('Subscribe to Plan')}
            </Button>
        );
    };

    return (
        <AuthenticatedLayout
            breadcrumbs={[{ label: t('Subscription Setting') }]}
            pageTitle={t('Subscription Setting')}
        >
            <Head title={t('Subscription Setting')} />
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="hidden md:block flex-1" />
                    <div className="bg-gray-100 dark:!bg-card p-1 rounded-lg w-full sm:w-auto">
                        <div className="grid grid-cols-2 gap-1 sm:flex sm:items-center">
                            {(['monthly', 'yearly'] as const).map((period) => (
                                <button
                                    key={period}
                                    onClick={() => setPricingPeriod(period)}
                                    className={`px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-all duration-200 text-center ${
                                        pricingPeriod === period
                                            ? 'bg-white dark:!bg-primary/15 text-gray-900 dark:!text-primary shadow-sm'
                                            : 'text-gray-600 dark:!text-muted-foreground hover:text-gray-900 dark:hover:!text-foreground'
                                    }`}
                                >
                                    {period === 'monthly' ? t('Monthly') : t('Yearly')}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 flex justify-end">
                        {canCreate && (
                            <TooltipProvider>
                                <Tooltip delayDuration={0}>
                                    <TooltipTrigger asChild>
                                        <Link href={route('plans.create')}>
                                            <Button size="sm">
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{t('Create')}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
                </div>

                {activePlans.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 pt-4">
                        {activePlans.map((plan) => {
                            const isPopular = plan.id === mostPopularPlanId && activePlans.length > 1 && (plan.orders_count || 0) > 0;

                            return (
                                <div
                                    key={plan.id}
                                    className={`relative rounded-2xl p-5 border-2 bg-white dark:!bg-card ${
                                        isPopular
                                            ? 'border-primary ring-2 ring-primary/20'
                                            : 'border-gray-200 dark:border-border'
                                    }`}
                                >
                                    {isPopular && (
                                        <div className="absolute -top-3.5 start-1/2 transform -translate-x-1/2 rtl:translate-x-1/2">
                                            <Badge className="bg-primary dark:bg-primary dark:!text-primary-foreground text-white px-3 py-1 text-xs font-bold shadow-md whitespace-nowrap">
                                                {t('Most Popular')}
                                            </Badge>
                                        </div>
                                    )}

                                    {!isCompanyUser && (
                                        <div className="absolute top-4 end-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={route('plans.edit', plan.id)} className="flex items-center">
                                                            <Edit className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                                                            {t('Edit')}
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleDelete(plan)}
                                                        className="text-red-600 focus:text-red-600"
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                                                        {t('Delete')}
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    )}

                                    <div className="text-center space-y-3 pt-1">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 dark:!text-foreground">{plan.name}</h3>
                                            {plan.description && (
                                                <p className="text-xs text-gray-600 dark:!text-muted-foreground mt-0.5">{plan.description}</p>
                                            )}
                                            {!isCompanyUser && !plan.status && (
                                                <Badge variant="secondary" className="mt-1">{t('Disabled')}</Badge>
                                            )}
                                        </div>

                                        <div>
                                            {plan.free_plan ? (
                                                <div>
                                                    <div className="text-3xl font-black text-primary">{t('Free')}</div>
                                                    <div className="text-primary font-semibold text-xs mt-0.5">{t('Forever')}</div>
                                                </div>
                                            ) : (
                                                <div className="flex items-baseline justify-center gap-1">
                                                    <span className="text-3xl font-black text-gray-900 dark:!text-foreground">
                                                        {formatAdminCurrency(pricingPeriod === 'monthly' ? plan.package_price_monthly : plan.package_price_yearly).replace('.00', '')}
                                                    </span>
                                                    <span className="text-sm text-gray-500 dark:!text-muted-foreground font-semibold">
                                                        /{pricingPeriod === 'monthly' ? t('mo') : t('yr')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2 py-2 border-y border-gray-100 dark:border-border text-left rtl:text-right">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                                <span className="text-xs sm:text-sm font-medium text-gray-700 dark:!text-muted-foreground">
                                                    {plan.number_of_users === -1 ? t('Unlimited users') : `${plan.number_of_users} ${t('users')}`}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                                <span className="text-xs sm:text-sm font-medium text-gray-700 dark:!text-muted-foreground">
                                                    {formatStorage(plan.storage_limit)} {t('storage')}
                                                </span>
                                            </div>
                                            {plan.trial && (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                                                    <span className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400">
                                                        {plan.trial_days}d {t('trial')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {isCompanyUser && (
                                            <div className="space-y-2 pt-1">
                                                {auth.user?.is_trial_done === 2 && auth.user.active_plan === plan.id && auth.user.plan_expire_date && new Date(auth.user.plan_expire_date) > new Date() ? (
                                                    <>
                                                        <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                                            <p className="text-xs text-blue-600 dark:text-blue-300">
                                                                {t('Trial Expire On')} {formatDate(auth.user.plan_expire_date)}
                                                            </p>
                                                        </div>
                                                        {routeExists('plans.subscribe') && (
                                                            <Button className="w-full" size="sm" onClick={() => router.visit(route('plans.subscribe', plan.id))}>
                                                                {t('Subscribe to Plan')}
                                                            </Button>
                                                        )}
                                                    </>
                                                ) : isCurrentlySubscribed(plan) ? (
                                                    <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                                        <p className="text-xs text-green-600 dark:text-green-300 font-medium">
                                                            {t('Expires on')} {formatDate(auth.user.plan_expire_date)}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <>
                                                        {subscribeButton(plan)}
                                                        {canStartTrial(plan) && (
                                                            <Button
                                                                className="w-full"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => handleStartTrial(plan)}
                                                            >
                                                                <Clock className="h-4 w-4 mr-2 rtl:mr-0 rtl:ml-2" />
                                                                {t('Start Trial')} ({plan.trial_days}d)
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 bg-gray-100 dark:!bg-card rounded-lg flex items-center justify-center mx-auto mb-4">
                            <Plus className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 dark:!text-foreground mb-2">
                            {t('No active plans found')}
                        </h3>
                        <p className="text-gray-600 dark:!text-muted-foreground mb-4">
                            {t('Create your first plan to get started')}
                        </p>
                        {canCreate && (
                            <Link href={route('plans.create')}>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />
                                    {t('Create Plan')}
                                </Button>
                            </Link>
                        )}
                    </div>
                )}
            </div>

            <Dialog open={!!deletingPlan} onOpenChange={() => setDeletingPlan(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t('Delete Plan')}</DialogTitle>
                        <DialogDescription>
                            {t('Are you sure you want to delete')} "{deletingPlan?.name}"? {t('This action cannot be undone.')}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setDeletingPlan(null)} className="w-full sm:w-auto">
                            {t('Cancel')}
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete} className="w-full sm:w-auto">
                            {t('Delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}

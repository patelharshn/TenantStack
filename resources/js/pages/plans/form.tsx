import { useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { InputError } from '@/components/ui/input-error';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatAdminCurrency } from '@/utils/helpers';

interface Plan {
    id?: number;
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
}

interface Props {
    plan?: Plan;
    isEdit?: boolean;
}

function PlanForm({ plan, isEdit = false }: Props) {
    const { t } = useTranslation();

    const getCurrencySymbol = () => {
        return formatAdminCurrency(1).replace(/[\d\s.,]/g, '').trim();
    };

    const { data, setData, post, put, processing, errors } = useForm({
        name: plan?.name || '',
        description: plan?.description || '',
        number_of_users: plan?.number_of_users || 1,
        storage_limit: plan?.storage_limit || 0,
        total: plan?.storage_limit || 0,
        status: plan?.status ?? true,
        free_plan: plan?.free_plan ?? false,
        package_price_yearly: plan?.package_price_yearly || 0,
        package_price_monthly: plan?.package_price_monthly || 0,

        trial: plan?.trial ?? false,
        trial_days: plan?.trial_days || 0,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (isEdit && plan) {
            put(route('plans.update', plan.id));
        } else {
            post(route('plans.store'));
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Sidebar - Quick Settings */}
                <div className="lg:col-span-3 space-y-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">{t('Quick Settings')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs">{t('Active')}</Label>
                                <Switch checked={data.status} onCheckedChange={(checked) => setData('status', checked)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="text-xs">{t('Trial')}</Label>
                                <Switch checked={data.trial} onCheckedChange={(checked) => setData('trial', checked)} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="text-xs">{t('Free')}</Label>
                                <Switch checked={data.free_plan} onCheckedChange={(checked) => setData('free_plan', checked)} />
                            </div>
                        </CardContent>
                    </Card>
                    {data.trial && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">{t('Trial Settings')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div>
                                    <Label className="text-xs">{t('Trial Days')}</Label>
                                    <Input type="number" placeholder={t('Enter trial days')} value={data.trial_days || 0} onChange={(e) => setData('trial_days', parseInt(e.target.value) || 0)} />
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    {!data.free_plan && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">{t('Pricing')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <Label className="text-xs">{t('Monthly')} ({getCurrencySymbol()})</Label>
                                    <Input type="number" step="0.01" placeholder={t('Enter monthly price')} value={data.package_price_monthly || 0} onChange={(e) => setData('package_price_monthly', parseFloat(e.target.value) || 0)} />
                                </div>
                                <div>
                                    <Label className="text-xs">{t('Yearly')} ({getCurrencySymbol()})</Label>
                                    <Input type="number" step="0.01" placeholder={t('Enter yearly price')} value={data.package_price_yearly || 0} onChange={(e) => setData('package_price_yearly', parseFloat(e.target.value) || 0)} />
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Main Content */}
                <div className="lg:col-span-9 space-y-6">
                    {/* Plan Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Plan Information')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <Label required>{t('Plan Name')}</Label>
                                    <Input placeholder={t('Enter plan name')} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                    <InputError message={errors.name} />
                                </div>
                                <div>
                                    <Label>{t('Max Users')}</Label>
                                    <Input type="number" placeholder={t('Enter max users')} value={data.number_of_users || ''} onChange={(e) => setData('number_of_users', parseInt(e.target.value) || 0)} />
                                    <p className="text-xs text-gray-500 mt-1">{t('Note: "-1" for Unlimited')}</p>
                                    <InputError message={errors.number_of_users} />
                                </div>
                                <div>
                                    <Label>{t('Storage Limit (GB)')}</Label>
                                    <Input type="number" placeholder={t('Enter storage limit in GB')} value={data.storage_limit || ''} onChange={(e) => {
                                        const value = parseInt(e.target.value) || 0;
                                        setData('storage_limit', value);
                                        setData('total', value);
                                    }} />
                                    <InputError message={errors.storage_limit} />
                                </div>
                            </div>
                            <div>
                                <Label>{t('Description')}</Label>
                                <Textarea placeholder={t('Enter plan description')} value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                                <InputError message={errors.description} />
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
                <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => window.history.back()}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                    {processing ? (isEdit ? t('Updating...') : t('Creating...')) : (isEdit ? t('Update') : t('Create'))}
                </Button>
            </div>
        </form>
    );
}

export default PlanForm;
export { PlanForm };

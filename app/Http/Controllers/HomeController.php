<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class HomeController extends Controller
{
    public function Dashboard(Request $request)
    {
        if (Auth::user()->type === 'superadmin') {
            return $this->superAdminDashboard();
        }

        return $this->regularDashboard();
    }

    private function superAdminDashboard()
    {
        $userData = User::where('type', '!=', 'superadmin')
            ->selectRaw('MONTH(created_at) as month, COUNT(*) as count')
            ->whereYear('created_at', now()->year)
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->keyBy('month');

        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $chartData = [];
        for ($i = 1; $i <= now()->month; $i++) {
            $chartData[] = [
                'month' => $months[$i - 1],
                'users' => (int) ($userData[$i]->count ?? 0),
            ];
        }

        $users = User::where('type', '!=', 'superadmin');

        return Inertia::render('SuperAdminDashboard', [
            'stats' => [
                'total_users' => (clone $users)->count(),
                'enabled_users' => (clone $users)->where('is_enable_login', true)->count(),
                'disabled_users' => (clone $users)->where('is_enable_login', false)->count(),
                'total_media' => Media::count(),
            ],
            'year' => now()->year,
            'chartData' => $chartData,
            'recentUsers' => (clone $users)->latest()->limit(6)
                ->get(['id', 'name', 'email', 'type', 'is_enable_login', 'created_at']),
        ]);
    }

    private function regularDashboard()
    {
        return Inertia::render('dashboard');
    }
}

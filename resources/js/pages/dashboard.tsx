import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { Users, FileText, CheckCircle, TrendingUp, Activity, BarChart3 } from 'lucide-react';

export default function Dashboard({ stats, activities, performanceTrend }: any) {
    // Calculate max value for chart scaling
    const maxScore = performanceTrend?.data ? Math.max(...performanceTrend.data, 100) : 100;
    
    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-y-auto bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Overview</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, Admin. Here's what's happening today.</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                            Export Report
                        </button>
                        <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#10A0F7] to-[#01E8AD] text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                            Create Module
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard 
                        title="Total Students" 
                        value={stats?.totalStudents ?? "0"} 
                        trend="All time" 
                        icon={<Users className="w-5 h-5 text-[#10A0F7]" />}
                        gradient="from-[#10A0F7]/10 to-transparent"
                    />
                    <StatCard 
                        title="Total Quizzes" 
                        value={stats?.totalQuizzes ?? "0"} 
                        trend="All time" 
                        icon={<FileText className="w-5 h-5 text-[#43B275]" />}
                        gradient="from-[#43B275]/10 to-transparent"
                    />
                    <StatCard 
                        title="Average Score" 
                        value={stats?.avgScore ?? "0"} 
                        trend="Out of all students" 
                        icon={<CheckCircle className="w-5 h-5 text-[#F59E0B]" />}
                        gradient="from-[#F59E0B]/10 to-transparent"
                    />
                    <StatCard 
                        title="Completion Rate" 
                        value={stats?.completionRate ?? "0%"} 
                        trend="Finished quizzes" 
                        icon={<Activity className="w-5 h-5 text-[#8B5CF6]" />}
                        gradient="from-[#8B5CF6]/10 to-transparent"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
                    {/* Main Chart Area */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <BarChart3 className="w-5 h-5 text-gray-500" />
                                Student Performance Trend
                            </h2>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Last 12 months</span>
                        </div>
                        
                        {/* Chart */}
                        <div className="relative h-[300px] w-full rounded-xl">
                            {performanceTrend && performanceTrend.data && performanceTrend.data.length > 0 ? (
                                <div className="flex items-end justify-between h-full px-2 gap-2 pb-8 pt-4 border-b border-gray-100 dark:border-gray-700">
                                    {performanceTrend.data.map((score: number, i: number) => {
                                        const height = maxScore > 0 ? (score / maxScore) * 100 : 0;
                                        return (
                                            <div key={i} className="w-full relative group flex flex-col justify-end h-full">
                                                {/* Tooltip */}
                                                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                    <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg py-1.5 px-2.5 whitespace-nowrap shadow-lg">
                                                        <div className="font-semibold">{performanceTrend.labels[i]}</div>
                                                        <div className="text-[#01E8AD]">{score > 0 ? score.toFixed(1) : 'No data'}</div>
                                                    </div>
                                                </div>
                                                
                                                {/* Bar */}
                                                <div 
                                                    className={`w-full rounded-t-md transition-all cursor-pointer ${
                                                        score > 0 
                                                            ? 'bg-gradient-to-t from-[#01E8AD] to-[#10A0F7] opacity-80 group-hover:opacity-100' 
                                                            : 'bg-gray-200 dark:bg-gray-700 opacity-30'
                                                    }`}
                                                    style={{ height: `${height}%`, minHeight: score > 0 ? '4px' : '2px' }}
                                                />
                                                
                                                {/* Label */}
                                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-500 dark:text-gray-400">
                                                    {performanceTrend.labels[i]}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <BarChart3 className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                                        <p className="text-gray-500 dark:text-gray-400 text-sm">No performance data available yet</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Recent Activities</h2>
                        <div className="space-y-6">
                            {activities && activities.length > 0 ? activities.map((activity: any) => (
                                <ActivityItem 
                                    key={activity.id}
                                    name={activity.name} 
                                    action={activity.action} 
                                    target={activity.target} 
                                    time={activity.time} 
                                    score={activity.score ? `${activity.score} pts` : null} 
                                />
                            )) : (
                                <p className="text-gray-500 dark:text-gray-400 text-sm">No recent activities found.</p>
                            )}
                        </div>
                        <button className="w-full mt-6 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-[#10A0F7] hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            View All Activity
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

function StatCard({ title, value, trend, icon, gradient }: any) {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-50`} />
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</span>
                    <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        {icon}
                    </div>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
                    <span className="text-xs font-medium text-[#43B275]">{trend}</span>
                </div>
            </div>
        </div>
    );
}

function ActivityItem({ name, action, target, time, score }: any) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10A0F7] to-[#01E8AD] flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
                {name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 dark:text-gray-200 truncate">
                    <span className="font-semibold">{name}</span> {action} <span className="font-medium text-[#10A0F7]">{target}</span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{time}</span>
                    {score && (
                        <>
                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                            <span className="text-xs font-semibold text-[#43B275]">Score: {score}</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

import AppLayout from '@/layouts/app-layout';

Dashboard.layout = (page: any) => (
    <AppLayout breadcrumbs={[{ title: 'Dashboard', href: dashboard() }]}>
        {page}
    </AppLayout>
);

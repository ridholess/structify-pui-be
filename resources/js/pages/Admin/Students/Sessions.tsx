import { Head, Link } from '@inertiajs/react';
import { Activity, ArrowLeft, CheckCircle, Clock } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

export default function SessionsIndex({ student, sessions }: any) {
    return (
        <>
            <Head title={`${student.name}'s Quiz Sessions`} />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
                    <Link href="/students" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors mr-2">
                        <ArrowLeft className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{student.name}'s Quiz Sessions</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Review the quizzes taken by this student and their scores.</p>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-2">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">Module Taken</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4">Date & Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {sessions.data.map((session: any) => (
                                    <tr key={session.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-[#8B5CF6]/10 text-[#8B5CF6]">
                                                <Activity className="w-4 h-4" />
                                            </div>
                                            {session.module?.title || 'Unknown Module'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {session.status === 'completed' ? (
                                                <span className="flex items-center gap-1 text-[#43B275] bg-[#43B275]/10 px-2 py-1 rounded-full w-max text-xs font-semibold">
                                                    <CheckCircle className="w-3 h-3" /> Completed
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-1 rounded-full w-max text-xs font-semibold">
                                                    <Clock className="w-3 h-3" /> Ongoing
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-900 dark:text-white font-bold">
                                            {session.score !== null ? `${session.score}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(session.start_time).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {sessions.data.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                            This student hasn't taken any quizzes yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {sessions.from || 0} to {sessions.to || 0} of {sessions.total} sessions
                        </span>
                        <div className="flex gap-2">
                            {sessions.prev_page_url && (
                                <Link href={sessions.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {sessions.next_page_url && (
                                <Link href={sessions.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

SessionsIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[
        { title: 'Students', href: '/students' },
        { title: 'Sessions', href: '#' }
    ]}>
        {page}
    </AppLayout>
);

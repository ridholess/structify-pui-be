import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function ResponsesIndex({ responses: rawResponses, filters: rawFilters }: any) {
    // Defensive: ensure props have safe defaults even if not passed.
    const responses = rawResponses ?? { data: [], from: 0, to: 0, total: 0, prev_page_url: null, next_page_url: null };
    const filters = rawFilters ?? { type: '', status: '' };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewing, setReviewing] = useState<any>(null);

    const { data, setData, put, errors, processing } = useForm({
        score: '',
        feedback: '',
    });

    const applyFilter = (next: Record<string, string>) => {
        const params = { type: filters?.type ?? '', status: filters?.status ?? '', ...next };
        Object.keys(params).forEach((k) => params[k] === '' && delete params[k]);
        router.get('/responses/all', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const openReview = (r: any) => {
        setReviewing(r);
        setData({
            score: r.score?.toString() ?? '',
            feedback: r.feedback ?? '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reviewing?.id) return;
        const id = reviewing.id;
        put(`/responses/${id}`, {
            onSuccess: () => setIsModalOpen(false),
        });
    };

    const statusBadge = (status: string) => (
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
            status === 'reviewed'
                ? 'bg-[#43B275]/15 text-[#3D7B59]'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
        }`}>
            {status}
        </span>
    );

    return (
        <>
            <Head title="Submissions" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                            <ClipboardCheck className="w-7 h-7 text-[#10A0F7]" /> Submissions
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Review speaking recordings and writing answers.</p>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href="/responses"
                            className="h-9 px-4 inline-flex items-center justify-center rounded-md text-sm font-medium bg-[#10A0F7] text-white hover:bg-[#10A0F7]/90 transition-colors"
                        >
                            View by Student
                        </Link>
                        <select
                            className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={filters?.type ?? ''}
                            onChange={e => applyFilter({ type: e.target.value })}
                        >
                            <option value="">All Types</option>
                            <option value="speaking">Speaking</option>
                            <option value="writing">Writing</option>
                        </select>
                        <select
                            className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={filters?.status ?? ''}
                            onChange={e => applyFilter({ status: e.target.value })}
                        >
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="reviewed">Reviewed</option>
                        </select>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-2">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">Student</th>
                                    <th className="px-6 py-4 w-1/3">Question</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Submission</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {(responses?.data ?? []).filter(Boolean).map((r: any) => (
                                    <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 text-gray-900 dark:text-white">
                                            <div className="font-medium">{r.user?.name}</div>
                                            <div className="text-xs text-gray-400">{r.user?.email}</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            <div className="line-clamp-2" title={r.question?.question}>{r.question?.question}</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400 capitalize">{r.type}</td>
                                        <td className="px-6 py-4">
                                            {r.type === 'speaking' && r.audio_url
                                                ? <audio controls src={r.audio_url} className="h-8 w-56 max-w-full" />
                                                : <div className="line-clamp-2 max-w-xs text-gray-600 dark:text-gray-300" title={r.answer_text}>{r.answer_text}</div>}
                                        </td>
                                        <td className="px-6 py-4">{statusBadge(r.status)}</td>
                                        <td className="px-6 py-4 text-gray-900 dark:text-white font-semibold">{r.score ?? '-'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => openReview(r)} className="px-3 py-1.5 rounded-md text-sm font-medium text-[#10A0F7] hover:bg-[#10A0F7]/10 transition-colors">
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {(responses?.data?.length ?? 0) === 0 && (
                                    <tr><td colSpan={7} className="px-6 py-10 text-center text-gray-400">No submissions yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {responses?.from ?? 0} to {responses?.to ?? 0} of {responses?.total ?? 0} submissions
                        </span>
                        <div className="flex gap-2">
                            {responses?.prev_page_url && (
                                <Link href={responses.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {responses?.next_page_url && (
                                <Link href={responses.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Review Submission</DialogTitle>
                    </DialogHeader>
                    {reviewing && (
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="rounded-lg bg-gray-50 dark:bg-gray-700/40 p-3">
                                <div className="text-xs text-gray-400 mb-1">Question</div>
                                <div className="text-sm text-gray-800 dark:text-gray-100">{reviewing.question?.question}</div>
                            </div>

                            <div className="space-y-2">
                                <Label>{reviewing.type === 'speaking' ? 'Recording' : 'Answer'}</Label>
                                {reviewing.type === 'speaking' && reviewing.audio_url
                                    ? <audio controls src={reviewing.audio_url} className="w-full" />
                                    : <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap max-h-48 overflow-y-auto">{reviewing.answer_text}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label>Score (0-100)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={data.score}
                                    onChange={e => setData('score', e.target.value)}
                                    placeholder="e.g. 85"
                                />
                                {errors.score && <div className="text-red-500 text-sm">{errors.score as string}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label>Feedback</Label>
                                <textarea
                                    value={data.feedback}
                                    onChange={e => setData('feedback', e.target.value)}
                                    rows={4}
                                    placeholder="Notes for the student..."
                                    className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                />
                                {errors.feedback && <div className="text-red-500 text-sm">{errors.feedback as string}</div>}
                            </div>

                            <DialogFooter className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={processing} className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white">
                                    {processing ? 'Saving...' : 'Save Review'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

ResponsesIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[
        { title: 'Submissions', href: '/responses' },
        { title: 'All Submissions', href: '/responses/all' }
    ]}>
        {page}
    </AppLayout>
);

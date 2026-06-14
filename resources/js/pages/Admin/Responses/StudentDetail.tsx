import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, FileText, Mic, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

interface Response {
    id: number;
    question_id: number;
    type: 'speaking' | 'writing';
    answer_text?: string;
    audio_url?: string;
    word_count?: number;
    time_spent_seconds?: number;
    status: 'pending' | 'reviewed';
    score?: number;
    feedback?: string;
    created_at: string;
    question: {
        id: number;
        question: string;
        type: string;
    };
}

interface StudentDetailProps {
    user: {
        id: number;
        name: string;
        email: string;
    };
    responses: Response[];
}

export default function StudentDetail({ user, responses }: StudentDetailProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewing, setReviewing] = useState<Response | null>(null);
    const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all');
    const [typeFilter, setTypeFilter] = useState<'all' | 'speaking' | 'writing'>('all');

    const { data, setData, put, errors, processing, reset } = useForm({
        score: '',
        feedback: '',
    });

    const openReview = (response: Response) => {
        setReviewing(response);
        setData({
            score: response.score?.toString() ?? '',
            feedback: response.feedback ?? '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        if (!reviewing?.id) {
            return;
        }
        
        put(`/responses/${reviewing.id}`, {
            onSuccess: () => {
                setIsModalOpen(false);
                reset();
            },
        });
    };

    const filteredResponses = responses.filter(r => {
        if (filter !== 'all' && r.status !== filter) {
            return false;
        }
        
        if (typeFilter !== 'all' && r.type !== typeFilter) {
            return false;
        }
        
        return true;
    });

    const pendingCount = responses.filter(r => r.status === 'pending').length;
    const reviewedCount = responses.filter(r => r.status === 'reviewed').length;

    const formatTime = (seconds?: number) => {
        if (!seconds) {
            return '-';
        }
        
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        
        return `${mins}m ${secs}s`;
    };

    return (
        <>
            <Head title={`${user.name} - Submissions`} />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <Link
                        href="/responses/grouped"
                        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white w-fit"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Students
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                                {user.name}
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">{user.email}</p>
                            <div className="flex gap-3 mt-3">
                                <Badge variant="outline" className="gap-1">
                                    <FileText className="w-3 h-3" />
                                    {responses.length} Total
                                </Badge>
                                {pendingCount > 0 && (
                                    <Badge variant="destructive" className="gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        {pendingCount} Pending
                                    </Badge>
                                )}
                                <Badge variant="default" className="gap-1 bg-green-500">
                                    <CheckCircle className="w-3 h-3" />
                                    {reviewedCount} Reviewed
                                </Badge>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value as any)}
                                className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 text-sm"
                            >
                                <option value="all">All Types</option>
                                <option value="speaking">Speaking</option>
                                <option value="writing">Writing</option>
                            </select>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value as any)}
                                className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 text-sm"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="reviewed">Reviewed</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Submissions List */}
                <div className="space-y-4">
                    {filteredResponses.map((response) => (
                        <div
                            key={response.id}
                            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow p-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 space-y-3">
                                    {/* Question */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            {response.type === 'speaking' ? (
                                                <Mic className="w-4 h-4 text-amber-500" />
                                            ) : (
                                                <FileText className="w-4 h-4 text-blue-500" />
                                            )}
                                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                {response.type}
                                            </span>
                                            <span className="text-xs text-gray-400">•</span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {new Date(response.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            {response.question.question}
                                        </div>
                                    </div>

                                    {/* Answer/Audio */}
                                    <div>
                                        {response.type === 'speaking' && response.audio_url ? (
                                            <audio
                                                controls
                                                src={response.audio_url}
                                                className="h-10 w-full max-w-md"
                                            />
                                        ) : response.type === 'writing' && response.answer_text ? (
                                            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-200 max-h-32 overflow-y-auto">
                                                {response.answer_text}
                                            </div>
                                        ) : null}
                                    </div>

                                    {/* Meta Info */}
                                    {response.type === 'writing' && (
                                        <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                                            {response.word_count && (
                                                <div className="flex items-center gap-1">
                                                    <FileText className="w-3 h-3" />
                                                    {response.word_count} words
                                                </div>
                                            )}
                                            {response.time_spent_seconds && (
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {formatTime(response.time_spent_seconds)}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Review Status */}
                                    {response.status === 'reviewed' && (
                                        <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">Score:</span>
                                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        {response.score}/100
                                                    </span>
                                                </div>
                                                {response.feedback && (
                                                    <div className="flex-1">
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">Feedback:</span>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                                                            {response.feedback}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-2">
                                    {response.status === 'pending' ? (
                                        <Badge variant="destructive">Pending</Badge>
                                    ) : (
                                        <Badge variant="default" className="bg-green-500">Reviewed</Badge>
                                    )}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openReview(response)}
                                        className="whitespace-nowrap"
                                    >
                                        {response.status === 'pending' ? 'Review' : 'Edit Review'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {filteredResponses.length === 0 && (
                        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                            <p className="text-gray-500 dark:text-gray-400">No submissions found.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Review Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            {reviewing?.type === 'speaking' ? (
                                <Mic className="w-5 h-5 text-amber-500" />
                            ) : (
                                <FileText className="w-5 h-5 text-blue-500" />
                            )}
                            Review {reviewing?.type === 'speaking' ? 'Speaking' : 'Writing'} Submission
                        </DialogTitle>
                    </DialogHeader>
                    {reviewing && (
                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            {/* Question */}
                            <div className="rounded-lg bg-gray-50 dark:bg-gray-700/40 p-4">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Question</div>
                                <div className="text-sm text-gray-800 dark:text-gray-100 font-medium">
                                    {reviewing.question?.question}
                                </div>
                            </div>

                            {/* Answer/Audio */}
                            <div className="space-y-2">
                                <Label className="text-base font-semibold">
                                    {reviewing.type === 'speaking' ? 'Recording' : 'Answer'}
                                </Label>
                                {reviewing.type === 'speaking' && reviewing.audio_url ? (
                                    <audio controls src={reviewing.audio_url} className="w-full" />
                                ) : reviewing.type === 'writing' && reviewing.answer_text ? (
                                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap max-h-64 overflow-y-auto">
                                        {reviewing.answer_text}
                                    </div>
                                ) : null}
                            </div>

                            {/* Meta Info for Writing */}
                            {reviewing.type === 'writing' && (
                                <div className="flex gap-6 text-sm">
                                    {reviewing.word_count && (
                                        <div>
                                            <span className="text-gray-500 dark:text-gray-400">Word Count:</span>
                                            <span className="ml-2 font-semibold text-gray-900 dark:text-white">
                                                {reviewing.word_count}
                                            </span>
                                        </div>
                                    )}
                                    {reviewing.time_spent_seconds && (
                                        <div>
                                            <span className="text-gray-500 dark:text-gray-400">Time Spent:</span>
                                            <span className="ml-2 font-semibold text-gray-900 dark:text-white">
                                                {formatTime(reviewing.time_spent_seconds)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Score Input */}
                            <div className="space-y-2">
                                <Label htmlFor="score" className="text-base font-semibold">
                                    Score (0-100) <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="score"
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={data.score}
                                    onChange={e => setData('score', e.target.value)}
                                    placeholder="e.g. 85"
                                    className="text-lg"
                                />
                                {errors.score && (
                                    <div className="text-red-500 text-sm">{errors.score as string}</div>
                                )}
                            </div>

                            {/* Feedback Input */}
                            <div className="space-y-2">
                                <Label htmlFor="feedback" className="text-base font-semibold">
                                    Feedback (Optional)
                                </Label>
                                <textarea
                                    id="feedback"
                                    value={data.feedback}
                                    onChange={e => setData('feedback', e.target.value)}
                                    rows={5}
                                    placeholder="Provide constructive feedback for the student..."
                                    className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10A0F7]"
                                />
                                {errors.feedback && (
                                    <div className="text-red-500 text-sm">{errors.feedback as string}</div>
                                )}
                            </div>

                            {/* Footer */}
                            <DialogFooter className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsModalOpen(false)}
                                    disabled={processing}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white"
                                >
                                    {processing ? 'Saving Review...' : 'Save Review'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

StudentDetail.layout = (page: any) => {
    const user = page.props?.user;
    
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Submissions', href: '/responses' },
                { title: 'By Student', href: '/responses/grouped' },
                ...(user ? [{ title: user.name, href: `/responses/student/${user.id}` }] : [])
            ]}
        >
            {page}
        </AppLayout>
    );
};

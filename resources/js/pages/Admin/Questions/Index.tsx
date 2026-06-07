import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { CheckSquare, Plus, Edit, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function QuestionsIndex({ questions, modules }: any) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<any>(null);

    const { data, setData, post, put, reset, errors, processing } = useForm({
        module_id: '',
        type: 'reading',
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
    });

    const openCreateModal = () => {
        setEditingQuestion(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (q: any) => {
        setEditingQuestion(q);
        setData({
            module_id: q.module_id,
            type: q.type,
            question: q.question,
            option_a: q.option_a || '',
            option_b: q.option_b || '',
            option_c: q.option_c || '',
            option_d: q.option_d || '',
            correct_answer: q.correct_answer || 'A',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingQuestion) {
            put(`/questions/${editingQuestion.id}`, {
                onSuccess: () => setIsModalOpen(false),
            });
        } else {
            post('/questions', {
                onSuccess: () => setIsModalOpen(false),
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this question?')) {
            router.delete(`/questions/${id}`);
        }
    };

    return (
        <>
            <Head title="Questions Bank" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Questions Bank</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage reading, speaking, and grammar questions.</p>
                    </div>
                    <button 
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#10A0F7] to-[#01E8AD] text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                        <Plus className="w-4 h-4" />
                        Add Question
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-4">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4 w-1/2">Question Text</th>
                                    <th className="px-6 py-4">Module</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {questions.data.map((q: any) => (
                                    <tr key={q.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 text-gray-900 dark:text-white">
                                            <div className="line-clamp-2" title={q.question}>
                                                {q.question}
                                            </div>
                                            {q.type === 'reading' && (
                                                <div className="text-xs text-[#43B275] font-semibold mt-1">
                                                    Ans: {q.correct_answer}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium">
                                                {q.module?.title || 'No Module'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400 capitalize">
                                            {q.type}
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                            <button onClick={() => openEditModal(q)} className="p-2 text-gray-500 hover:text-[#10A0F7] transition-colors rounded-lg hover:bg-[#10A0F7]/10">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(q.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {questions.from} to {questions.to} of {questions.total} questions
                        </span>
                        <div className="flex gap-2">
                            {questions.prev_page_url && (
                                <Link href={questions.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {questions.next_page_url && (
                                <Link href={questions.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingQuestion ? 'Edit Question' : 'Add Question'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Module</Label>
                                <select 
                                    className="flex h-9 w-full rounded-md border border-input bg-white dark:bg-gray-800 dark:text-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                    value={data.module_id}
                                    onChange={e => setData('module_id', e.target.value)}
                                >
                                    <option value="" disabled>Select Module</option>
                                    {modules.map((m: any) => (
                                        <option key={m.id} value={m.id}>{m.title}</option>
                                    ))}
                                </select>
                                {errors.module_id && <div className="text-red-500 text-sm">{errors.module_id as string}</div>}
                            </div>
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <select 
                                    className="flex h-9 w-full rounded-md border border-input bg-white dark:bg-gray-800 dark:text-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                    value={data.type}
                                    onChange={e => setData('type', e.target.value)}
                                >
                                    <option value="reading">Reading</option>
                                    <option value="speaking">Speaking</option>
                                </select>
                                {errors.type && <div className="text-red-500 text-sm">{errors.type as string}</div>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Question Text</Label>
                            <Input 
                                value={data.question} 
                                onChange={e => setData('question', e.target.value)} 
                                placeholder="Enter the prompt or question"
                            />
                            {errors.question && <div className="text-red-500 text-sm">{errors.question as string}</div>}
                        </div>

                        {data.type === 'reading' && (
                            <div className="space-y-4 border-t pt-4 mt-4 border-gray-100 dark:border-gray-700">
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Multiple Choice Options</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Option A</Label>
                                        <Input value={data.option_a} onChange={e => setData('option_a', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Option B</Label>
                                        <Input value={data.option_b} onChange={e => setData('option_b', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Option C</Label>
                                        <Input value={data.option_c} onChange={e => setData('option_c', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Option D</Label>
                                        <Input value={data.option_d} onChange={e => setData('option_d', e.target.value)} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Correct Answer</Label>
                                    <select 
                                        className="flex h-9 w-full rounded-md border border-input bg-white dark:bg-gray-800 dark:text-white px-3 py-1 text-sm shadow-sm transition-colors"
                                        value={data.correct_answer}
                                        onChange={e => setData('correct_answer', e.target.value)}
                                    >
                                        <option value="A">Option A</option>
                                        <option value="B">Option B</option>
                                        <option value="C">Option C</option>
                                        <option value="D">Option D</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={processing} className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white">
                                {processing ? 'Saving...' : 'Save Question'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

        </>
    );
}

QuestionsIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[{ title: 'Questions Bank', href: '/questions' }]}>
        {page}
    </AppLayout>
);

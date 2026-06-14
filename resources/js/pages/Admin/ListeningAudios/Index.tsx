import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function ListeningAudiosIndex({ audios, modules }: any) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState<any>(null);

    const { data, setData, post, reset, transform, errors, processing } = useForm({
        module_id: '',
        title: '',
        audio: null as File | null,
    });

    const openCreateModal = () => {
        setEditing(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (a: any) => {
        setEditing(a);
        setData({
            module_id: a.module_id,
            title: a.title,
            audio: null,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // File uploads need multipart/form-data; PHP can't parse it on PUT,
        // so edits go out as POST with a spoofed _method.
        if (editing) {
            transform((d) => ({ ...d, _method: 'put' }));
            post(`/listening-audios/${editing.id}`, {
                forceFormData: true,
                onSuccess: () => setIsModalOpen(false),
            });
        } else {
            transform((d) => d);
            post('/listening-audios', {
                forceFormData: true,
                onSuccess: () => setIsModalOpen(false),
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Delete this audio? Questions using it will lose their audio link.')) {
            router.delete(`/listening-audios/${id}`);
        }
    };

    return (
        <>
            <Head title="Listening Audios" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Listening Audios</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Upload voice clips. One audio can have multiple questions.</p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-linear-to-r from-[#10A0F7] to-[#01E8AD] text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                        <Plus className="w-4 h-4" />
                        Upload Audio
                    </button>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-4">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Module</th>
                                    <th className="px-6 py-4">Questions</th>
                                    <th className="px-6 py-4">Preview</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {audios.data.map((a: any) => (
                                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{a.title}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium">
                                                {a.module?.title || 'No Module'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{a.questions_count ?? 0}</td>
                                        <td className="px-6 py-4">
                                            {a.audio_url && <audio controls src={a.audio_url} className="h-8 w-56 max-w-full" />}
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                            <button onClick={() => openEditModal(a)} className="p-2 text-gray-500 hover:text-[#10A0F7] transition-colors rounded-lg hover:bg-[#10A0F7]/10">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(a.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {audios.from} to {audios.to} of {audios.total} audios
                        </span>
                        <div className="flex gap-2">
                            {audios.prev_page_url && (
                                <Link href={audios.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {audios.next_page_url && (
                                <Link href={audios.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Audio' : 'Upload Audio'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Module</Label>
                            <select
                                className="flex h-9 w-full rounded-md border border-input bg-white dark:bg-gray-800 dark:text-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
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
                            <Label>Title</Label>
                            <Input
                                value={data.title}
                                onChange={e => setData('title', e.target.value)}
                                placeholder="e.g. Lecture 1: Photosynthesis"
                            />
                            {errors.title && <div className="text-red-500 text-sm">{errors.title as string}</div>}
                        </div>

                        <div className="space-y-2">
                            <Label>Audio File</Label>
                            <input
                                type="file"
                                accept="audio/*"
                                onChange={e => setData('audio', e.target.files?.[0] ?? null)}
                                className="block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-[#10A0F7]/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#10A0F7] hover:file:bg-[#10A0F7]/20"
                            />
                            <p className="text-xs text-gray-400">MP3, WAV, M4A, AAC or OGG. Max 10 MB.{editing ? ' Leave empty to keep the current file.' : ''}</p>
                            {editing?.audio_url && !data.audio && (
                                <audio controls src={editing.audio_url} className="mt-2 w-full" />
                            )}
                            {errors.audio && <div className="text-red-500 text-sm">{errors.audio as string}</div>}
                        </div>

                        <DialogFooter className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={processing} className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white">
                                {processing ? 'Saving...' : 'Save Audio'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

ListeningAudiosIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[{ title: 'Listening Audios', href: '/listening-audios' }]}>
        {page}
    </AppLayout>
);

import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { FileText, Plus, Edit, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function ModulesIndex({ modules }: any) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingModule, setEditingModule] = useState<any>(null);

    const { data, setData, post, put, reset, errors, processing } = useForm({
        title: '',
        description: '',
    });

    const openCreateModal = () => {
        setEditingModule(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (module: any) => {
        setEditingModule(module);
        setData({
            title: module.title,
            description: module.description || '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingModule) {
            put(`/modules/${editingModule.id}`, {
                onSuccess: () => setIsModalOpen(false),
            });
        } else {
            post('/modules', {
                onSuccess: () => setIsModalOpen(false),
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this module?')) {
            router.delete(`/modules/${id}`);
        }
    };

    return (
        <>
            <Head title="Manage Modules" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Modules</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage TOEFL topics, reading materials, and speaking prompts.</p>
                    </div>
                    <button 
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#10A0F7] to-[#01E8AD] text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                        <Plus className="w-4 h-4" />
                        Create Module
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-4">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Created At</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {modules.data.map((module: any) => (
                                    <tr key={module.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-[#10A0F7]/10 text-[#10A0F7]">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                            {module.title}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400 max-w-xs truncate">
                                            {module.description || 'No description'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(module.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                            <button onClick={() => openEditModal(module)} className="p-2 text-gray-500 hover:text-[#10A0F7] transition-colors rounded-lg hover:bg-[#10A0F7]/10">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(module.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination Placeholder */}
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {modules.from} to {modules.to} of {modules.total} modules
                        </span>
                        <div className="flex gap-2">
                            {modules.prev_page_url && (
                                <Link href={modules.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {modules.next_page_url && (
                                <Link href={modules.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingModule ? 'Edit Module' : 'Create Module'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input 
                                id="title" 
                                value={data.title} 
                                onChange={e => setData('title', e.target.value)} 
                                placeholder="Module title"
                            />
                            {errors.title && <div className="text-red-500 text-sm mt-1">{errors.title as string}</div>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Input 
                                id="description" 
                                value={data.description} 
                                onChange={e => setData('description', e.target.value)} 
                                placeholder="Short description"
                            />
                            {errors.description && <div className="text-red-500 text-sm mt-1">{errors.description as string}</div>}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={processing} className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white">
                                {processing ? 'Saving...' : 'Save Module'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

        </>
    );
}

ModulesIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[{ title: 'Modules', href: '/modules' }]}>
        {page}
    </AppLayout>
);

import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Users, Plus, Edit, Trash2, Activity } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function StudentsIndex({ students }: any) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<any>(null);

    const { data, setData, post, put, reset, errors, processing } = useForm({
        name: '',
        email: '',
        password: '',
    });

    const openCreateModal = () => {
        setEditingStudent(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (student: any) => {
        setEditingStudent(student);
        setData({
            name: student.name,
            email: student.email,
            password: '', // Leave blank unless changing
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingStudent) {
            put(`/students/${editingStudent.id}`, {
                onSuccess: () => setIsModalOpen(false),
            });
        } else {
            post('/students', {
                onSuccess: () => setIsModalOpen(false),
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this student?')) {
            router.delete(`/students/${id}`);
        }
    };

    return (
        <>
            <Head title="Manage Students" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Students</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage user accounts and view their quiz sessions.</p>
                    </div>
                    <button 
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#10A0F7] to-[#01E8AD] text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                        <Plus className="w-4 h-4" />
                        Add Student
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-4">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Quiz Sessions</th>
                                    <th className="px-6 py-4">Joined At</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {students.data.map((student: any) => (
                                    <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/25 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-[#43B275]/10 text-[#43B275]">
                                                <Users className="w-4 h-4" />
                                            </div>
                                            {student.name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {student.email}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            <span className="font-semibold text-gray-900 dark:text-white mr-2">{student.quiz_sessions_count}</span> sessions
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(student.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                            <Link href={`/students/${student.id}/sessions`} className="p-2 text-gray-500 hover:text-[#8B5CF6] transition-colors rounded-lg hover:bg-[#8B5CF6]/10" title="View Sessions">
                                                <Activity className="w-4 h-4" />
                                            </Link>
                                            <button onClick={() => openEditModal(student)} className="p-2 text-gray-500 hover:text-[#10A0F7] transition-colors rounded-lg hover:bg-[#10A0F7]/10" title="Edit">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(student.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {students.data.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                            No students found. Add your first student!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {students.from || 0} to {students.to || 0} of {students.total} students
                        </span>
                        <div className="flex gap-2">
                            {students.prev_page_url && (
                                <Link href={students.prev_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Prev</Link>
                            )}
                            {students.next_page_url && (
                                <Link href={students.next_page_url} className="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">Next</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingStudent ? 'Edit Student' : 'Add Student'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input 
                                id="name" 
                                value={data.name} 
                                onChange={e => setData('name', e.target.value)} 
                                placeholder="John Doe"
                            />
                            {errors.name && <div className="text-red-500 text-sm mt-1">{errors.name as string}</div>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input 
                                id="email" 
                                type="email"
                                value={data.email} 
                                onChange={e => setData('email', e.target.value)} 
                                placeholder="john@example.com"
                            />
                            {errors.email && <div className="text-red-500 text-sm mt-1">{errors.email as string}</div>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password {editingStudent && <span className="text-gray-400 font-normal">(Leave blank to keep current)</span>}</Label>
                            <Input 
                                id="password" 
                                type="password"
                                value={data.password} 
                                onChange={e => setData('password', e.target.value)} 
                                placeholder="Min 8 characters"
                            />
                            {errors.password && <div className="text-red-500 text-sm mt-1">{errors.password as string}</div>}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={processing} className="bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white">
                                {processing ? 'Saving...' : 'Save Student'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

        </>
    );
}

StudentsIndex.layout = (page: any) => (
    <AppLayout breadcrumbs={[{ title: 'Students', href: '/students' }]}>
        {page}
    </AppLayout>
);

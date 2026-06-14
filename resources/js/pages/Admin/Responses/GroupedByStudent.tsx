import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Users, ClipboardCheck, FileText, Mic, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Student {
    user_id: number;
    name: string;
    email: string;
    total_responses: number;
    pending_responses: number;
    reviewed_responses: number;
    latest_responses: any[];
    last_submission: string;
}

export default function GroupedByStudent({ students }: { students: Student[] }) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const viewStudentResponses = (userId: number) => {
        router.get(`/responses/student/${userId}`);
    };

    return (
        <>
            <Head title="Student Submissions" />
            <div className="flex h-full flex-1 flex-col gap-6 bg-[#F8FAFC] dark:bg-[#1E1E2E] p-6 rounded-tl-2xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                            <Users className="w-7 h-7 text-[#10A0F7]" /> Students with Submissions
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Review student submissions grouped by user
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                        <Link
                            href="/responses/all"
                            className="h-9 px-4 inline-flex items-center justify-center rounded-md text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            All Submissions
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredStudents.map((student) => (
                        <Card
                            key={student.user_id}
                            className="hover:shadow-lg transition-shadow cursor-pointer"
                            onClick={() => viewStudentResponses(student.user_id)}
                        >
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center justify-between">
                                    <div>
                                        <div className="font-semibold text-gray-900 dark:text-white">
                                            {student.name}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 font-normal mt-1">
                                            {student.email}
                                        </div>
                                    </div>
                                    {student.pending_responses > 0 && (
                                        <Badge variant="destructive" className="ml-2">
                                            {student.pending_responses} pending
                                        </Badge>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                            <ClipboardCheck className="w-4 h-4" />
                                            Total Submissions
                                        </div>
                                        <span className="font-semibold text-gray-900 dark:text-white">
                                            {student.total_responses}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                                            <Clock className="w-4 h-4" />
                                            Pending Review
                                        </div>
                                        <span className="font-semibold text-amber-700 dark:text-amber-500">
                                            {student.pending_responses}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                                            <CheckCircle className="w-4 h-4" />
                                            Reviewed
                                        </div>
                                        <span className="font-semibold text-green-700 dark:text-green-500">
                                            {student.reviewed_responses}
                                        </span>
                                    </div>

                                    {student.last_submission && (
                                        <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                Last submission: {new Date(student.last_submission).toLocaleDateString()}
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => viewStudentResponses(student.user_id)}
                                        className="w-full mt-2 px-4 py-2 rounded-md text-sm font-medium bg-[#10A0F7] hover:bg-[#10A0F7]/90 text-white transition-colors"
                                    >
                                        View Submissions
                                    </button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {filteredStudents.length === 0 && (
                        <div className="col-span-full text-center py-12">
                            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">
                                {searchTerm ? 'No students found matching your search.' : 'No student submissions yet.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

GroupedByStudent.layout = (page: any) => (
    <AppLayout breadcrumbs={[
        { title: 'Submissions', href: '/responses' },
        { title: 'By Student', href: '/responses/grouped' }
    ]}>
        {page}
    </AppLayout>
);

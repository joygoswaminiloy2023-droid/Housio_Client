import SidebarDashboard from '@/components/shared/SidebarDashboard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />
            <main className="lg:ml-64 pt-14 lg:pt-8 p-4 lg:p-8">
                {children}
            </main>
        </div>
    );
}
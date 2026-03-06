import Sidebar from "./Sidebar";

export default function AppLayout({ children }) {
    return (
        <div className="flex min-h-screen bg-gray-950">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-6 lg:p-8 min-h-screen">
                {children}
            </main>
        </div>
    );
}

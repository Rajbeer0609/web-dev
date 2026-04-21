import { AuthGuard } from "@/components/AuthGuard";
import { MobileNav } from "@/components/MobileNav";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] gap-4 px-4 pt-4">
        <Sidebar />
        <div className="min-w-0 flex-1 pb-24 md:pb-16">
          <TopBar />
          {children}
        </div>
      </div>
      <MobileNav />
    </AuthGuard>
  );
}

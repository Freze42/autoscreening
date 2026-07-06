import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";
import { Sidebar } from "@/components/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await seedDatabase();
  } catch {
    // already seeded
  }

  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar userName={session.name} userEmail={session.email} />
      <main className="flex-1 ml-0 lg:ml-64 min-h-screen">
        <div className="p-4 lg:p-8 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

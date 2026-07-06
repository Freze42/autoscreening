import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";

export default async function Home() {
  // Seed database on first visit
  try {
    await seedDatabase();
  } catch (e) {
    // ignore seed errors on subsequent visits
  }

  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}

import ResponsiveLayout from "../../app/components/ResponsiveLayout";
import { getUserShellData } from "../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getUserShellData();

  if (!data) {
    redirect("/login");
  }

  return (
    <ResponsiveLayout
      cars={data.cars || []}
      activeCarId={data.activeCarId}
      catalogCars={[]}
      userEmail={data.user.email || "Usuario"}
      userPlan={data.user.plan}
    >
      {children}
    </ResponsiveLayout>
  );
}

import Dashboard from "../../components/dashboard";
import { getActiveCarData } from "../../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const data = await getActiveCarData({
    includeTasks: true,
    includeHistory: true,
    includeChecks: true,
  });

  if (!data) {
    redirect("/login");
  }

  return (
    <Dashboard
      activeCar={data.activeCar}
      cars={data.cars || []}
      activeCarId={data.activeCarId}
      user={data.user}
    />
  );
}

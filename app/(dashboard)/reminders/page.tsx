import Reminders from "../../components/reminders";
import { getActiveCarData } from "../../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function RemindersPage() {
  const data = await getActiveCarData({ includeReminders: true });

  if (!data) {
    redirect("/login");
  }

  return (
    <Reminders
      activeCar={data.activeCar}
      cars={data.cars || []}
      activeCarId={data.activeCarId}
    />
  );
}

import { redirect } from "next/navigation";
import AssistantChat from "../../components/AssistantChat";
import { getActiveCarData } from "../../../lib/get-active-car";

export default async function AssistantPage() {
  const data = await getActiveCarData({
    includeTasks: true,
    includeHistory: true,
    includeReminders: true,
    includeChecks: true,
    includeFuelLogs: true,
  });

  if (!data) {
    redirect("/login");
  }

  return (
    <AssistantChat
      activeCar={data.activeCar}
      isPro={data.user.plan === "PRO"}
    />
  );
}

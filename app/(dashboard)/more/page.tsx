import MoreMenu from "../../components/more";
import { getUserShellData } from "../../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function MorePage() {
  const data = await getUserShellData();

  if (!data) {
    redirect("/login");
  }

  return (
    <MoreMenu
      userPlan={data.user.plan || "STANDARD"}
      userEmail={data.user.email}
      userName={data.user.name}
      avatarUrl={data.user.avatarUrl}
    />
  );
}

import MyCar from "../../components/mycar";
import MobileBackHeader from "../../components/MobileBackHeader";
import { getActiveCarData } from "../../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function MyCarPage() {
  const data = await getActiveCarData({
    includeHistory: true,
    includeDocuments: true,
    includeFuelLogs: true,
  });
  
  if (!data) {
    redirect("/login");
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 lg:mx-0 lg:max-w-none lg:p-0">
      <MobileBackHeader title="Mi auto" />
      <MyCar car={data.activeCar} />
    </div>
  );
}
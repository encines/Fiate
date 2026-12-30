import Settings from "../../components/settings";
import MobileBackHeader from "../../components/MobileBackHeader";
import { getActiveCarData } from "../../../lib/get-active-car";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const data = await getActiveCarData({});
  
  if (!data) {
    redirect("/login");
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 lg:mx-0 lg:max-w-none lg:p-0">
      <MobileBackHeader title="Configuración" />
      <Settings
        cars={data.cars || []}
        car={data.activeCar}
        user={data.user}
      />
    </div>
  );
}

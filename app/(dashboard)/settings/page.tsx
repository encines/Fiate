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
    <div className="mobile-shell lg:max-w-none lg:p-0">
      <MobileBackHeader title="Configuración" />
      <Settings
        cars={data.cars || []}
        car={data.activeCar}
        user={data.user}
      />
    </div>
  );
}

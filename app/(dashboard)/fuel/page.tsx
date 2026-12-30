import FuelTracker from "../../components/FuelTracker";
import MobileBackHeader from "../../components/MobileBackHeader";
import { getUserShellData } from "../../../lib/get-active-car";
import { createClient } from "../../../lib/supabase/server";
import { redirect } from "next/navigation";

export default async function FuelPage() {
  const data = await getUserShellData();

  if (!data) {
    redirect("/login");
  }

  if (!data.activeCarId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-zinc-500">Selecciona un vehículo para ver su bitácora de combustible.</p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: fuelLogs, error } = await supabase
    .from('FuelLog')
    .select('*')
    .eq('userCarId', data.activeCarId)
    .order('date', { ascending: false });

  if (error) {
    console.error("Error cargando fuel logs:", error);
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 lg:mx-0 lg:max-w-none lg:p-8">
      <MobileBackHeader title="Combustible" />
      <FuelTracker fuelLogs={(fuelLogs || []) as any} activeCarId={data.activeCarId} />
    </div>
  );
}

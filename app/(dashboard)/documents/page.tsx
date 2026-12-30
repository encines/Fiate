import DocumentManager from "../../components/DocumentManager";
import MobileBackHeader from "../../components/MobileBackHeader";
import { getUserShellData } from "../../../lib/get-active-car";
import { createClient } from "../../../lib/supabase/server";
import { getCachedBatchSignedUrls } from "../../../lib/signed-url-cache";
import { redirect } from "next/navigation";

export default async function DocumentsPage() {
  const data = await getUserShellData();

  if (!data) {
    redirect("/login");
  }

  if (!data.activeCarId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-zinc-500">Selecciona un vehículo para gestionar sus documentos.</p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rawDocuments, error: docsError } = await supabase
    .from('CarDocument')
    .select('*')
    .eq('userCarId', data.activeCarId)
    .order('createdAt', { ascending: false });

  if (docsError) {
    console.error("Error cargando documentos:", docsError);
  }

  // Recolectar todas las rutas de Storage para firmarlas en 1 sola llamada batch
  const allStoragePaths: string[] = [];
  const parsedDocs = (rawDocuments || []).map((doc) => {
    let entries: string[] = [];
    try {
      const parsed = JSON.parse(doc.imageUrl || "[]");
      if (Array.isArray(parsed)) {
        entries = parsed.filter((p): p is string => typeof p === "string" && Boolean(p));
      } else if (typeof parsed === "string" && parsed) {
        entries = [parsed];
      }
    } catch {
      if (typeof doc.imageUrl === "string" && doc.imageUrl) {
        entries = [doc.imageUrl];
      }
    }

    for (const entry of entries) {
      if (!entry.startsWith("data:") && !entry.startsWith("http")) {
        allStoragePaths.push(entry);
      }
    }

    return { doc, entries };
  });

  const signedMap = await getCachedBatchSignedUrls(
    supabase,
    "documents",
    allStoragePaths,
  );

  const documents = parsedDocs.map(({ doc, entries }) => {
    const urls = entries
      .map((entry) =>
        entry.startsWith("data:") || entry.startsWith("http")
          ? entry
          : signedMap.get(entry) || null,
      )
      .filter((u): u is string => Boolean(u));

    return {
      ...doc,
      displayUrls: urls,
    };
  });

  return (
    <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 lg:mx-0 lg:max-w-none lg:p-8">
      <MobileBackHeader title="Documentos" />
      <DocumentManager
        documents={documents as any}
        activeCarId={data.activeCarId}
        userPlan={data.user?.plan || "STANDARD"}
      />
    </div>
  );
}

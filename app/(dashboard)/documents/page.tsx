import DocumentManager from "../../components/DocumentManager";
import { getUserShellData } from "../../../lib/get-active-car";
import { createClient } from "../../../lib/supabase/server";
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

  const signedMap = new Map<string, string>();
  const uniquePaths = Array.from(new Set(allStoragePaths));
  if (uniquePaths.length > 0) {
    const { data: signedList } = await supabase.storage
      .from("documents")
      .createSignedUrls(uniquePaths, 3600);
    if (signedList) {
      for (const item of signedList) {
        if (item.path && item.signedUrl) {
          signedMap.set(item.path, item.signedUrl);
        }
      }
    }
  }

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
    <div className="p-8">
      <DocumentManager
        documents={documents as any}
        activeCarId={data.activeCarId}
        userPlan={data.user?.plan || "STANDARD"}
      />
    </div>
  );
}

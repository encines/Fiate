import type { Metadata } from "next";
import Header from "../components/header";
import Footer from "../components/footer";
import ServiciosPage from "../components/servicios";

export const metadata: Metadata = {
  title: "Servicios — Fiate",
  description:
    "Descubre todo lo que Fiate hace por tu auto: salud, mantenimiento, historial, combustible, documentos y más.",
};

export default function Page() {
  return (
    <main className="min-h-screen">
      <Header />
      <ServiciosPage />
      <Footer />
    </main>
  );
}

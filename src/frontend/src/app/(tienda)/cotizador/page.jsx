import PanelGestionSolar from "@/src/components/PanelGestionSolar";

export const metadata = {
  title: "Cotizador Solar | Anglo Electric",
  description:
    "Obtén una recomendación de kit solar según los datos de tu propiedad.",
};

export default function CotizadorPage() {
  return (
    <main className="container mx-auto px-4 py-6 max-w-7xl">
      <PanelGestionSolar vista="cotizador" />
    </main>
  );
}
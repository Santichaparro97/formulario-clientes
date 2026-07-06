import "./globals.css";

export const metadata = {
  title: "NEXO · Contanos de tu negocio",
  description: "Formulario para armar tu página web. Simple y rápido.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f1a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

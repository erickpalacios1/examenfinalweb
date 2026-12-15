import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TOY MAYHEM — Colección y carreras arcade",
  description: "Colecciona autos diecast, personaliza tu garaje y compite en una pista de escritorio.",
  icons: { icon: "/toy-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}

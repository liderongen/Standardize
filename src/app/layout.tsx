import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Standardize — Interactive ISO & ASTM Engineering Standards Calculator",
  description:
    "Client-side interactive engineering standards workspace with parametric schematics, sequential formula evaluation, constraint checking, and SI/Imperial unit conversion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className="h-full overflow-hidden bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}

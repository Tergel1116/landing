import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Монгол Ардын Нам CMS",
  description: "Admin-managed bilingual presentation website.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ewidencja sprzętu",
  description: "Ewidencja firmowego sprzętu IT",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}

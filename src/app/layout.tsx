import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NetDiff | Network Security Intelligence",
  description: "Network Change Detection and Exposure Analysis Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import type { Metadata } from "next";
import "./globals.css";
import { DataProvider } from "@/components/providers/DataProvider";

export const metadata: Metadata = {
  title: "BICHAT — AI Business Intelligence",
  description: "Upload your CSV data, ask natural language questions, and get instant interactive charts and AI-driven insights. No SQL knowledge needed.",
  keywords: ["business intelligence", "AI", "data analytics", "charts", "CSV", "dashboard"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen">
        <DataProvider>
          {children}
        </DataProvider>
      </body>
    </html>
  );
}

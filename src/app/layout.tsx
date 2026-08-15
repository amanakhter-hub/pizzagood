import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hermes Platform — Your AI Agent, Ready to Go",
  description:
    "Subscribe and get a pre-installed Hermes AI agent on shared VPS infrastructure with a built-in chat panel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SDR Nexx",
  description: "Gerador de e-mails de prospecção — Nexx Consulting",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, background: "#f5f5f3", fontFamily: "Inter, system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}

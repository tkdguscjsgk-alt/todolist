import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shared Todo",
  description: "A login-free shared todo list app"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

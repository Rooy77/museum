import type { Metadata } from "next";
import { Poppins } from "next/font/google";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={poppins.variable}
      style={{
        "--font-aminute": "var(--font-poppins)",
        fontFamily: "var(--font-poppins), system-ui, sans-serif",
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
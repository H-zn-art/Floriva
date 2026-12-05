import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Dashboard Admin | Floriva",
    template: "%s | Admin Floriva",
  },
  description: "Dashboard internal Admin Floriva untuk manajemen produk, pesanan, dan operasional.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

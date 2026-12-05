import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Dashboard Staf | Floriva",
    template: "%s | Staf Floriva",
  },
  description: "Dashboard operasional staf pengelola Floriva.",
  robots: { index: false, follow: false },
};

export default function StafLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

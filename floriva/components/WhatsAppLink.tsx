"use client";
import { useFlorivaWaNumber } from "@/lib/use-floriva-settings";

const WA_MSG = encodeURIComponent(
  "Halo Floriva, saya ingin bertanya mengenai produk dan layanan Floriva. Bisa dibantu? Terima kasih."
);

interface Props {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export default function WhatsAppLink({ className, style, children }: Props) {
  const waNumber = useFlorivaWaNumber();
  return (
    <a
      href={`https://wa.me/${waNumber}?text=${WA_MSG}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={style}
    >
      {children}
    </a>
  );
}

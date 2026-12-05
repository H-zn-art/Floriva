"use client";

interface VoucherPakaiButtonProps {
  kodeVoucher: string;
}

export default function VoucherPakaiButton({ kodeVoucher }: VoucherPakaiButtonProps) {
  const handleClick = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("floriva_voucher", kodeVoucher);
      window.location.href = `/katalog?voucher=${encodeURIComponent(kodeVoucher)}`;
    }
  };

  return (
    <button
      onClick={handleClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        background: "#8B264A",
        color: "white",
        padding: "8px 14px",
        borderRadius: "10px",
        fontSize: "12px",
        fontWeight: "700",
        whiteSpace: "nowrap",
        border: "none",
        cursor: "pointer",
      }}
    >
      Pakai Sekarang →
    </button>
  );
}

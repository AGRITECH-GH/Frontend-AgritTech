export default function TrustStrip() {
  return (
    <div className="hidden bg-[#112b11] py-2 sm:block">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 text-xs text-white/60 sm:px-6 lg:px-8">
        <span>🤝 Direct from Farmers</span>
        <span className="hidden sm:block">🔒 Secure Payments with Paystack</span>
        <span className="hidden lg:block">💵 Cash on Delivery Available</span>
      </div>
    </div>
  );
}

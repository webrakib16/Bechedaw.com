import BecomeSellerForm from "@/components/shared/BecomeSellerForm";

export default function UserBecomeSellerPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Become a Seller
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Apply to upgrade your buyer account and start posting pre-owned items.
        </p>
      </div>
      <BecomeSellerForm />
    </div>
  );
}

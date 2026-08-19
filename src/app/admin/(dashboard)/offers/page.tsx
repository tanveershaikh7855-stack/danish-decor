import { getAllOffers } from "@/lib/data";
import OffersAdmin from "@/components/admin/OffersAdmin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Offers",
};

export default async function AdminOffersPage() {
  const offers = await getAllOffers();

  return (
    <>
      <AdminPageHeader
        title="Offers"
        description="Publish seasonal deals, discounts and promotions. Auto-hide based on start / end dates."
      />
      <OffersAdmin offers={offers} />
    </>
  );
}

import { MerchClient } from "@/components/admin/MerchClient";

export const metadata = { title: "Bestsellers" };

export default function AdminBestsellersPage() {
  return <MerchClient mode="bestsellers" />;
}

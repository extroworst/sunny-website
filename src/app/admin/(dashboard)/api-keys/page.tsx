import { ApiKeysClient } from "@/components/admin/ApiKeysClient";

export const metadata = { title: "API keys" };

export default function AdminApiKeysPage() {
  return <ApiKeysClient />;
}
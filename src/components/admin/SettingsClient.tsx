"use client";

import { useEffect, useState } from "react";
import { api, Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea, useToast } from "./ui";

type SettingsMap = Record<string, string>;
const KEYS: Array<{ key: string; label: string; hint?: string; type?: string; area?: boolean }> = [
  { key: "store.name", label: "Store name" },
  { key: "store.support_email", label: "Support email", type: "email" },
  { key: "store.support_phone", label: "Support phone" },
  { key: "store.whatsapp", label: "WhatsApp number" },
  { key: "store.currency", label: "Currency" },
  { key: "store.default_low_stock", label: "Default low-stock threshold", hint: "Used when adding new variants." },
  { key: "store.status", label: "Store status", hint: "open shows the store; other values pause new orders." },
];

export function SettingsClient() {
  const { push } = useToast();
  const [settings, setSettings] = useState<SettingsMap | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { api<{ settings: SettingsMap }>("/api/admin/settings").then((d) => setSettings(d.settings)).catch((e) => setError((e as Error).message)); }, []);

  const set = (key: string, value: string) => setSettings((s) => s ? { ...s, [key]: value } : s);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!settings) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Settings" description="Store-wide preferences. Saved to D1 and read by the storefront." />

      <Card className="max-w-2xl p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {KEYS.map((k) => (
            <div key={k.key} className={k.area ? "sm:col-span-2" : ""}>
              <Field label={k.label} hint={k.hint}>
                {k.area ? (
                  <Textarea value={settings[k.key] ?? ""} onChange={(e) => set(k.key, e.target.value)} />
                ) : k.key === "store.status" ? (
                  <Select value={settings[k.key] ?? "open"} onChange={(e) => set(k.key, e.target.value)}>
                    <option value="open">Open</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="closed">Closed</option>
                  </Select>
                ) : (
                  <Input type={k.type ?? "text"} value={settings[k.key] ?? ""} onChange={(e) => set(k.key, e.target.value)} />
                )}
              </Field>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Button
            loading={busy}
            className="w-full sm:w-auto"
            onClick={async () => {
              setBusy(true);
              try {
                await api("/api/admin/settings", { method: "PATCH", body: JSON.stringify(settings) });
                push("Settings saved");
              } catch (e) {
                push((e as Error).message, "err");
              } finally {
                setBusy(false);
              }
            }}
          >
            Save settings
          </Button>
        </div>
      </Card>
    </div>
  );
}
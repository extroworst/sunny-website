"use client";

import { useEffect, useState } from "react";
import { api, Button, Card, ConfirmDialog, EmptyState, Input, PageHeader, Spinner, useToast } from "./ui";

type Log = {
  id: string;
  admin_email: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  detail: string | null;
  created_at: string;
};

export function AuditClient() {
  const { push } = useToast();
  const [logs, setLogs] = useState<Log[] | null>(null);
  const [q, setQ] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ logs: Log[] }>(`/api/admin/audit-logs${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setLogs(data.logs);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);
  useEffect(() => {
    if (logs === null) return;
    const t = setTimeout(() => { load().catch((e) => setError((e as Error).message)); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!logs) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader
        title="Audit log"
        description="Every admin action with who, what and when. The log itself is audited."
        actions={
          <Button variant="danger" onClick={() => setConfirmClear(true)}>Clear log</Button>
        }
      />

      <Card>
        <div className="border-b border-line p-3">
          <Input placeholder="Search action, email, resource…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {logs.length === 0 ? (
          <EmptyState title="No log entries" hint="Admin actions will be recorded here." />
        ) : (
          <div className="max-h-[65vh] overflow-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-porcelain">
                <tr>
                  <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">When</th>
                  <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Admin</th>
                  <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Action</th>
                  <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Detail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-stage/50">
                    <td className="border-b border-line px-3 py-2 whitespace-nowrap text-xs text-faint">{new Date(l.created_at).toLocaleString()}</td>
                    <td className="border-b border-line px-3 py-2 text-xs text-ink-soft">{l.admin_email ?? "system"}</td>
                    <td className="border-b border-line px-3 py-2"><code className="rounded bg-stage px-1.5 py-0.5 text-[11px] text-ink">{l.action}</code></td>
                    <td className="border-b border-line px-3 py-2 text-xs text-ink-soft">
                      {l.detail ?? ""}
                      {l.resource_id && <span className="ml-1 font-mono text-faint">({l.resource_id})</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmClear}
        title="Clear the entire audit log?"
        message="This permanently removes every recorded action. A 'log cleared' entry is written immediately after."
        danger
        confirmLabel="Clear log"
        onConfirm={async () => {
          try {
            await api("/api/admin/audit-logs", { method: "DELETE" });
            push("Audit log cleared");
            await load();
          } catch (e) {
            push((e as Error).message, "err");
          }
          setConfirmClear(false);
        }}
        onClose={() => setConfirmClear(false)}
      />
    </div>
  );
}
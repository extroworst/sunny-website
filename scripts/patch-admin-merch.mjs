import fs from "node:fs";
import path from "node:path";

const merchRoute = `import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { updateProductMerch } from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Body = {
  isNew?: boolean;
  bestseller?: boolean;
  featured?: boolean;
  priority?: number;
};

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await ctx.params;
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  try {
    await updateProductMerch(id, body);
    await logAudit({
      admin,
      action: "product.edited",
      resource: "product",
      resourceId: id,
      detail: \`merch \${JSON.stringify(body)}\`,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Update failed." },
      { status: 400 },
    );
  }
}
`;

const out = path.join("src", "app", "api", "admin", "products", "[id]", "merch", "route.ts");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, merchRoute);
console.log("wrote", out);

// Patch ProductForm: status + priority
const formPath = path.join("src", "components", "admin", "ProductForm.tsx");
let form = fs.readFileSync(formPath, "utf8");
form = form.replace(
  'const STATUS = ["draft", "active", "archived"] as const;',
  'const STATUS = ["draft", "active", "out_of_stock", "archived"] as const;',
);
if (!form.includes("priority:")) {
  form = form.replace(
    "bestseller: boolean;\n  variants:",
    "bestseller: boolean;\n  priority: number;\n  variants:",
  );
  form = form.replace(
    "status: \"draft\", featured: false, isNew: true, bestseller: false,",
    "status: \"draft\", featured: false, isNew: true, bestseller: false, priority: 0,",
  );
  form = form.replace(
    "bestseller: data.product.bestseller === 1,",
    "bestseller: data.product.bestseller === 1,\n          priority: Number(data.product.priority ?? 0),",
  );
  form = form.replace(
    "bestseller: draft.bestseller,",
    "bestseller: draft.bestseller,\n      priority: Math.max(0, Math.floor(Number(draft.priority) || 0)),",
  );
}
if (!form.includes('label="Priority"')) {
  form = form.replace(
    '{STATUS.map((s) => <option key={s} value={s}>{s === "active" ? "Active - live on storefront" : s === "draft" ? "Draft - not visible" : "Archived - hidden"}</option>)}',
    '{STATUS.map((s) => <option key={s} value={s}>{s === "active" ? "Active — live on storefront" : s === "draft" ? "Draft — not visible" : s === "out_of_stock" ? "Out of stock" : "Archived — hidden"}</option>)}',
  );
  // Insert priority field after merch toggles if present
  const toggleBlock = form.indexOf("bestseller");
  // Add a simple priority input near status
  form = form.replace(
    '<h2 className="mb-3 text-sm font-semibold text-ink">Status</h2>',
    `<h2 className="mb-3 text-sm font-semibold text-ink">Status</h2>
            <div className="mb-3">
              <Field label="Priority">
                <Input
                  type="number"
                  min={0}
                  value={String(draft.priority ?? 0)}
                  onChange={(e) => set("priority", Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                />
              </Field>
              <p className="mt-1 text-[11px] text-faint">Higher priority ranks first on the storefront among active products.</p>
            </div>`,
  );
}
fs.writeFileSync(formPath, form);
console.log("patched ProductForm");

// Dashboard API: attach product metrics
const dashPath = path.join("src", "app", "api", "admin", "dashboard", "route.ts");
let dash = fs.readFileSync(dashPath, "utf8");
if (!dash.includes("productDashboardMetrics")) {
  dash = dash.replace(
    'import { dashboardSummary } from "@/lib/server/ops";',
    'import { dashboardSummary } from "@/lib/server/ops";\nimport { productDashboardMetrics } from "@/lib/server/adminProducts";',
  );
  dash = dash.replace(
    "const summary = await dashboardSummary();\n  return NextResponse.json(summary);",
    "const [summary, products] = await Promise.all([dashboardSummary(), productDashboardMetrics()]);\n  return NextResponse.json({ ...summary, products });",
  );
  fs.writeFileSync(dashPath, dash);
  console.log("patched dashboard route");
}

console.log("done");

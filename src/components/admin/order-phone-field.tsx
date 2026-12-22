"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function OrderPhoneField({
  orderId,
  phone,
}: {
  orderId: string;
  phone: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(phone ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    const next = value.trim();
    if (next === (phone ?? "").trim()) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer_phone: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "No se pudo guardar el teléfono");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo guardar el teléfono");
    } finally {
      setSaving(false);
    }
  }

  return (
    <label className="block space-y-1">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        Teléfono
      </span>
      <input
        type="tel"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => void save()}
        placeholder="351 305 3755"
        disabled={saving}
        className="w-full min-w-[9rem] rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-800"
      />
    </label>
  );
}

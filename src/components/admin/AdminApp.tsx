"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  Gift,
  Film,
  Truck,
  Settings as SettingsIcon,
  MessageSquare,
  LogOut,
  Loader2,
  Trash2,
  Plus,
  ShieldCheck,
  ClipboardList,
  Save,
  Check,
} from "lucide-react";
import { Logo } from "@/components/Brand";

type AnyRow = Record<string, any>;

const TABS = [
  { key: "dashboard", label: "الإحصائيات", icon: LayoutDashboard },
  { key: "orders", label: "الطلبات", icon: ClipboardList },
  { key: "products", label: "المنتجات والأسعار", icon: Package },
  { key: "gifts", label: "الهدايا", icon: Gift },
  { key: "scenes", label: "المقدمة السينمائية", icon: Film },
  { key: "delivery", label: "شركات التوصيل", icon: Truck },
  { key: "settings", label: "التواصل والإعدادات", icon: SettingsIcon },
  { key: "messages", label: "الرسائل", icon: MessageSquare },
];

const STATUSES = ["new", "confirmed", "preparing", "shipped", "completed", "cancelled"];

function Text({
  label,
  value,
  onSave,
  area,
  ltr,
}: {
  label: string;
  value: string;
  onSave: (v: string) => void;
  area?: boolean;
  ltr?: boolean;
}) {
  const [v, setV] = useState(value ?? "");
  useEffect(() => setV(value ?? ""), [value]);

  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">{label}</span>
      {area ? (
        <textarea
          rows={3}
          value={v}
          dir={ltr ? "ltr" : undefined}
          onChange={(e) => setV(e.target.value)}
          onBlur={() => v !== value && onSave(v)}
          className="field resize-none text-[0.88rem]"
        />
      ) : (
        <input
          value={v}
          dir={ltr ? "ltr" : undefined}
          onChange={(e) => setV(e.target.value)}
          onBlur={() => v !== value && onSave(v)}
          className="field text-[0.88rem]"
        />
      )}
    </label>
  );
}

function Num({
  label,
  value,
  onSave,
}: {
  label: string;
  value: number;
  onSave: (v: number) => void;
}) {
  const [v, setV] = useState(String(value ?? 0));
  useEffect(() => setV(String(value ?? 0)), [value]);

  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">{label}</span>
      <input
        type="number"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={() => {
          const n = Number(v);
          if (Number.isFinite(n) && n !== value) onSave(n);
        }}
        className="field num text-[0.88rem]"
      />
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
      <h2 className="eyebrow text-muted">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AdminApp() {
  const [data, setData] = useState<AnyRow | null>(null);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState("dashboard");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState("");

  const [newProduct, setNewProduct] = useState({
    nameAr: "",
    nameFr: "",
    nameEn: "",
    grp: "grain",
    weightLabel: "",
    variantLabel: "",
    price: "",
    stock: "0",
    descAr: "",
    image: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/state");
    if (res.ok) {
      const d = await res.json();
      setData(d);
      setAuthed(true);
    } else {
      setAuthed(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const d = await res.json();

      if (!res.ok || !d.ok) {
        setError(
          d.error === "no_password_configured"
            ? "ADMIN_PASSWORD غير مضبوط في ملف .env"
            : "كلمة المرور غير صحيحة",
        );
        return;
      }

      await load();
    } finally {
      setBusy(false);
    }
  };

  const save = useCallback(
    async (entity: string, id: string | number | null, patch: AnyRow, key?: string) => {
      setBusy(true);
      setSaveError("");

      try {
        const res = await fetch("/api/admin/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entity, id, patch, key }),
        });

        const d = await res.json();

        if (!res.ok || !d.ok) {
          setSaveError(
            d.error === "product_exists"
              ? "هاد المعرّف مستعمل من قبل."
              : "ما قدرناش نحفظو التعديل. عاود المحاولة.",
          );
          return false;
        }

        setFlash("تم الحفظ ✓");
        window.setTimeout(() => setFlash(""), 2500);
        await load();
        return true;
      } catch {
        setSaveError("وقع مشكل في الاتصال. عاود المحاولة.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [load],
  );

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");

    if (!newProduct.nameAr.trim() || !newProduct.variantLabel.trim()) {
      setSaveError("دخل اسم المنتج والوزن أو الحجم الأول.");
      return;
    }

    const price = Number(newProduct.price);
    const stock = Number(newProduct.stock);

    if (!Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || stock < 0) {
      setSaveError("الثمن والمخزون خاصهم يكونو أرقام صحيحة.");
      return;
    }

    const id = `custom-${Date.now().toString(36)}`;

    const ok = await save("product-create", id, {
      ...newProduct,
      price,
      stock,
    });

    if (ok) {
      setNewProduct({
        nameAr: "",
        nameFr: "",
        nameEn: "",
        grp: "grain",
        weightLabel: "",
        variantLabel: "",
        price: "",
        stock: "0",
        descAr: "",
        image: "",
      });
      setFlash("تمت إضافة المنتج ✓");
    }
  };

  if (authed === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-green" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-[78vh] items-center justify-center px-5 py-16">
        <form
          onSubmit={login}
          className="w-full max-w-[420px] rounded-[22px] border border-line bg-paper p-9"
        >
          <div className="flex items-center gap-3">
            <Logo size={44} className="text-green" />
            <div>
              <h1 className="latin-display text-[1.35rem] font-semibold text-green">Beldi Store</h1>
              <p className="text-[0.82rem] text-muted">لوحة الإدارة · Administration</p>
            </div>
          </div>

          <label className="mt-8 block">
            <span className="mb-2 block text-[0.86rem] font-bold text-ink/85">كلمة المرور</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              dir="ltr"
            />
          </label>

          {error ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[0.86rem] text-red-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={busy} className="btn btn-green mt-6 w-full">
            <ShieldCheck size={17} />
            تسجيل الدخول
          </button>

          <p className="mt-5 text-[0.78rem] leading-relaxed text-muted">
            كلمة المرور تُضبط في متغير البيئة <code dir="ltr">ADMIN_PASSWORD</code> داخل ملف{" "}
            <code dir="ltr">.env</code> وليست موجودة في الكود.
          </p>
        </form>
      </div>
    );
  }

  const d = data!;
  const stats: AnyRow[] = d.stats ?? [];
  const statOf = (s: string) => stats.find((x) => x.status === s)?.count ?? 0;
  const totalSales = stats
    .filter((x) => x.status !== "cancelled")
    .reduce((sum, x) => sum + Number(x.total ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo size={40} className="text-green" />
          <div>
            <h1 className="latin-display text-[1.35rem] font-semibold text-green">Beldi Store</h1>
            <p className="text-[0.82rem] text-muted">لوحة الإدارة</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {flash ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-olive/15 px-3.5 py-2 text-[0.82rem] font-bold text-olive">
              <Check size={15} /> {flash}
            </span>
          ) : null}
          {busy ? <Loader2 size={17} className="animate-spin text-muted" /> : null}
          <button
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              setAuthed(false);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[0.83rem] font-bold text-muted hover:border-red-300 hover:text-red-600"
          >
            <LogOut size={15} /> خروج
          </button>
        </div>
      </div>

      {saveError ? (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {saveError}
        </p>
      ) : null}

      <div className="mt-7 grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-line bg-paper p-2 lg:flex-col lg:overflow-visible">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-3 text-[0.88rem] font-bold transition-colors ${
                tab === t.key ? "bg-green text-cream" : "text-ink/75 hover:bg-sand/60"
              }`}
            >
              <t.icon size={17} />
              {t.label}
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          {tab === "dashboard" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "عدد الطلبات", value: d.orders.length },
                  { label: "المبيعات (DH)", value: totalSales },
                  { label: "الطلبات الجديدة", value: statOf("new") },
                  { label: "الزبائن", value: new Set(d.orders.map((o: AnyRow) => o.phone)).size },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl border border-line bg-paper p-5">
                    <span className="text-[0.78rem] font-bold text-muted">{c.label}</span>
                    <div className="num mt-2 text-[1.95rem] font-extrabold leading-none text-green">
                      {c.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {STATUSES.map((s) => (
                  <div key={s} className="rounded-2xl border border-line bg-sand/35 p-4">
                    <span className="text-[0.76rem] font-bold text-muted">{s}</span>
                    <div className="num mt-1.5 text-[1.5rem] font-bold text-green">{statOf(s)}</div>
                  </div>
                ))}
              </div>

              <Panel title="آخر الطلبات">
                <div className="overflow-x-auto">
                  <table className="ledger">
                    <thead>
                      <tr>
                        <th className="text-start">الرقم</th>
                        <th className="text-start">الزبون</th>
                        <th className="text-start">المدينة</th>
                        <th className="text-start">المجموع</th>
                        <th className="text-start">الحالة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.orders.slice(0, 8).map((o: AnyRow) => (
                        <tr key={o.id}>
                          <td className="num font-bold">{o.code}</td>
                          <td>{o.customerName}</td>
                          <td>{o.city}</td>
                          <td className="price">{o.total} DH</td>
                          <td>{o.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </>
          ) : null}

          {tab === "orders" ? (
            <Panel title="جميع الطلبات">
              <div className="space-y-3">
                {d.orders.map((o: AnyRow) => (
                  <div key={o.id} className="rounded-2xl border border-line bg-sand/25 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="num text-[1.05rem] font-bold text-green">{o.code}</div>
                        <div className="mt-1 text-[0.85rem] text-muted">
                          {o.customerName} · <span className="num" dir="ltr">{o.phone}</span> · {o.city}
                        </div>
                        <div className="text-[0.82rem] text-muted">
                          {o.address} {o.notes ? `· ${o.notes}` : ""}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="num price text-[1.15rem]">{o.total} DH</span>
                        <select
                          value={o.status}
                          onChange={(e) => save("order", o.id, { status: e.target.value })}
                          className="field w-auto py-2 text-[0.84rem]"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button
                          onClick={() => {
                            if (window.confirm("واش متأكد بغيتي تمسح هاد الطلب؟")) {
                              save("order-delete", o.id, {});
                            }
                          }}
                          aria-label="delete"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 border-t border-line pt-3">
                      <ul className="space-y-1.5">
                        {(o.items ?? []).map((i: AnyRow, idx: number) => (
                          <li key={idx} className="num flex items-center justify-between text-[0.84rem] text-ink/80">
                            <span>
                              {i.name} — {i.label}
                              {i.grind !== "none" ? ` · ${i.grind}` : ""} × {i.qty}
                            </span>
                            <span>{i.lineTotal} DH</span>
                          </li>
                        ))}
                      </ul>
                      {(o.gifts ?? []).length > 0 ? (
                        <p className="mt-2 text-[0.82rem] text-[#7a5713]">
                          هدايا: {(o.gifts ?? []).join(" + ")} — مجاني
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
                {d.orders.length === 0 ? <p className="text-muted">لا توجد طلبات بعد.</p> : null}
              </div>
            </Panel>
          ) : null}

          {tab === "products" ? (
            <div className="space-y-5">
              <Panel title="إضافة منتج جديد">
                <form onSubmit={createProduct} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">اسم المنتج بالعربية *</span>
                      <input required className="field" value={newProduct.nameAr} onChange={(e) => setNewProduct({ ...newProduct, nameAr: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">الاسم بالفرنسية</span>
                      <input dir="ltr" className="field" value={newProduct.nameFr} onChange={(e) => setNewProduct({ ...newProduct, nameFr: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">الاسم بالإنجليزية</span>
                      <input dir="ltr" className="field" value={newProduct.nameEn} onChange={(e) => setNewProduct({ ...newProduct, nameEn: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">صنف المنتج</span>
                      <select className="field" value={newProduct.grp} onChange={(e) => setNewProduct({ ...newProduct, grp: e.target.value })}>
                        <option value="grain">حبوب</option>
                        <option value="blend">خلطة</option>
                        <option value="protein">بروتين</option>
                        <option value="pack">باك</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">الوزن / الحجم *</span>
                      <input required className="field" placeholder="مثال: 13 kg" value={newProduct.variantLabel} onChange={(e) => setNewProduct({ ...newProduct, variantLabel: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">الثمن (DH) *</span>
                      <input required min="0" type="number" className="field num" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">المخزون</span>
                      <input min="0" type="number" className="field num" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">وصف المنتج</span>
                      <input className="field" value={newProduct.descAr} onChange={(e) => setNewProduct({ ...newProduct, descAr: e.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">مسار الصورة</span>
                      <input dir="ltr" className="field" placeholder="/images/product.jpg" value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} />
                    </label>
                  </div>
                  <button type="submit" disabled={busy} className="btn btn-green">
                    <Plus size={17} /> إضافة المنتج
                  </button>
                </form>
              </Panel>

              {d.products.map((p: AnyRow) => (
                <Panel key={p.id} title={`${p.nameAr} · ${p.id}`}>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Text label="الاسم (ع)" value={p.nameAr} onSave={(v) => save("product", p.id, { nameAr: v })} />
                    <Text label="الاسم (fr)" value={p.nameFr} onSave={(v) => save("product", p.id, { nameFr: v })} ltr />
                    <Text label="الاسم (en)" value={p.nameEn} onSave={(v) => save("product", p.id, { nameEn: v })} ltr />
                    <Text label="الوصف (ع)" value={p.descAr} onSave={(v) => save("product", p.id, { descAr: v })} area />
                    <Text label="الصورة (path)" value={p.image} onSave={(v) => save("product", p.id, { image: v })} ltr />
                    <Text label="موضع الصورة" value={p.imagePos} onSave={(v) => save("product", p.id, { imagePos: v })} ltr />
                    <Text label="الأوزان" value={p.weightLabel} onSave={(v) => save("product", p.id, { weightLabel: v })} />
                    <Num label="الترتيب" value={p.sortOrder} onSave={(v) => save("product", p.id, { sortOrder: v })} />
                    <label className="block">
                      <span className="mb-1.5 block text-[0.76rem] font-bold text-muted">حالة المنتج</span>
                      <button
                        onClick={() => save("product", p.id, { active: !p.active })}
                        className={`rounded-full px-4 py-2 text-[0.82rem] font-bold ${
                          p.active ? "bg-olive/20 text-olive" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.active ? "مفعّل" : "معطّل"}
                      </button>
                    </label>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.active ? (
                      <button
                        onClick={() => {
                          if (window.confirm(`واش متأكد بغيتي تخفي "${p.nameAr}" من المتجر؟ الطلبات القديمة غتبقى محفوظة.`)) {
                            save("product-delete", p.id, {});
                          }
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={15} /> إخفاء المنتج من المتجر
                      </button>
                    ) : (
                      <button
                        onClick={() => save("product", p.id, { active: true })}
                        className="rounded-full border border-olive/30 px-4 py-2 text-sm font-bold text-olive"
                      >
                        إعادة إظهار المنتج
                      </button>
                    )}
                  </div>

                  <div className="mt-5 overflow-x-auto">
                    <table className="ledger">
                      <thead>
                        <tr>
                          <th className="text-start">الحجم/الوزن</th>
                          <th className="text-start">الطحن</th>
                          <th className="text-start">السعر (DH)</th>
                          <th className="text-start">المخزون</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(p.variants ?? []).map((v: AnyRow) => (
                          <tr key={v.id}>
                            <td className="num font-bold">{v.label}</td>
                            <td>{v.grind}</td>
                            <td>
                              <input
                                type="number"
                                defaultValue={v.price}
                                onBlur={(e) => save("variant", v.id, { price: Number(e.target.value) })}
                                className="field num w-28 py-1.5 text-[0.86rem]"
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                defaultValue={v.stock}
                                onBlur={(e) => save("variant", v.id, { stock: Number(e.target.value) })}
                                className="field num w-24 py-1.5 text-[0.86rem]"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              ))}
            </div>
          ) : null}

          {tab === "gifts" ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {d.gifts.map((g: AnyRow) => (
                <Panel key={g.code} title={g.nameAr}>
                  <div className="grid gap-4">
                    <Text label="الاسم (ع)" value={g.nameAr} onSave={(v) => save("gift", g.code, { nameAr: v })} />
                    <Text label="الوصف (ع)" value={g.descAr} onSave={(v) => save("gift", g.code, { descAr: v })} area />
                    <Text label="الصورة (path)" value={g.image} onSave={(v) => save("gift", g.code, { image: v })} ltr />
                    <Text label="موضع الصورة" value={g.imagePos} onSave={(v) => save("gift", g.code, { imagePos: v })} ltr />
                  </div>
                </Panel>
              ))}
            </div>
          ) : null}

          {tab === "scenes" ? (
            <div className="space-y-5">
              {d.scenes.map((s: AnyRow) => (
                <Panel key={s.id} title={`المشهد ${s.sortOrder}`}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Text label="الصورة (path)" value={s.image} onSave={(v) => save("scene", s.id, { image: v })} ltr />
                    <Text label="موضع الصورة" value={s.imagePos} onSave={(v) => save("scene", s.id, { imagePos: v })} ltr />
                    <Text label="العنوان (ع)" value={s.titleAr} onSave={(v) => save("scene", s.id, { titleAr: v })} />
                    <Text label="العنوان (fr)" value={s.titleFr} onSave={(v) => save("scene", s.id, { titleFr: v })} ltr />
                    <Text label="النص (ع)" value={s.textAr} onSave={(v) => save("scene", s.id, { textAr: v })} area />
                    <Text label="النص (fr)" value={s.textFr} onSave={(v) => save("scene", s.id, { textFr: v })} area ltr />
                    <Num label="الترتيب" value={s.sortOrder} onSave={(v) => save("scene", s.id, { sortOrder: v })} />
                    <div className="flex items-end gap-2">
                      <button
                        onClick={() => save("scene", s.id, { active: !s.active })}
                        className={`rounded-full px-4 py-2.5 text-[0.82rem] font-bold ${
                          s.active ? "bg-olive/20 text-olive" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {s.active ? "ظاهر" : "مخفي"}
                      </button>
                      <button
                        onClick={() => save("scene-delete", s.id, {})}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </Panel>
              ))}

              <button
                onClick={() =>
                  save("scene", null, {
                    image: "/images/scene-table.jpg",
                    imagePos: "50% 50%",
                    titleAr: "مشهد جديد",
                    titleFr: "Nouvelle scène",
                    titleEn: "New scene",
                    textAr: "النص بالدارجة المغربية",
                    textFr: "Texte en français",
                    textEn: "Text in English",
                    sortOrder: d.scenes.length + 1,
                  })
                }
                className="btn btn-green"
              >
                <Plus size={17} /> إضافة مشهد
              </button>
            </div>
          ) : null}

          {tab === "delivery" ? (
            <Panel title="شركات التوصيل (تكاليف داخلية لا تظهر للزبون)">
              <div className="space-y-4">
                {d.deliveryCompanies.map((c: AnyRow) => (
                  <div key={c.id} className="grid gap-4 rounded-2xl border border-line bg-sand/25 p-4 sm:grid-cols-4">
                    <Text label="الشركة" value={c.name} onSave={(v) => save("delivery", c.id, { ...c, name: v })} />
                    <Text label="التواصل" value={c.contact} onSave={(v) => save("delivery", c.id, { ...c, contact: v })} />
                    <Num label="التكلفة (DH)" value={c.cost} onSave={(v) => save("delivery", c.id, { ...c, cost: v })} />
                    <div className="flex items-end gap-2">
                      <button
                        onClick={() => save("delivery-delete", c.id, {})}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={() =>
                    save("delivery", null, { name: "شركة توصيل جديدة", contact: "", cost: 0, notes: "" })
                  }
                  className="btn btn-green"
                >
                  <Plus size={17} /> إضافة شركة توصيل
                </button>

                <p className="text-[0.82rem] leading-relaxed text-muted">
                  مصاريف التوصيل المسجلة هنا داخلية فقط، والتوصيل مجاني للزبون في جميع الحالات.
                </p>
              </div>
            </Panel>
          ) : null}

          {tab === "settings" ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <Panel title="بيانات التواصل">
                <div className="grid gap-4">
                  <Text label="رقم الهاتف" value={d.settings.phone ?? ""} onSave={(v) => save("setting", null, { value: v }, "phone")} ltr />
                  <Text label="واتساب" value={d.settings.whatsapp ?? ""} onSave={(v) => save("setting", null, { value: v }, "whatsapp")} ltr />
                  <Text label="إنستغرام" value={d.settings.instagram ?? ""} onSave={(v) => save("setting", null, { value: v }, "instagram")} ltr />
                  <Text label="فيسبوك" value={d.settings.facebook ?? ""} onSave={(v) => save("setting", null, { value: v }, "facebook")} ltr />
                  <Text label="البريد الإلكتروني" value={d.settings.email ?? ""} onSave={(v) => save("setting", null, { value: v }, "email")} ltr />
                  <Text label="العنوان" value={d.settings.address ?? ""} onSave={(v) => save("setting", null, { value: v }, "address")} />
                </div>
              </Panel>

              <Panel title="إعدادات المتجر">
                <div className="grid gap-4">
                  <Text
                    label="المقدمة السينمائية (true/false)"
                    value={d.settings.introEnabled ?? "true"}
                    onSave={(v) => save("setting", null, { value: v }, "introEnabled")}
                    ltr
                  />
                  <Text
                    label="عبارة التوصيل المجاني"
                    value={d.settings.freeDeliveryNote ?? ""}
                    onSave={(v) => save("setting", null, { value: v }, "freeDeliveryNote")}
                    ltr
                  />
                  <div className="rounded-2xl border border-line bg-sand/35 p-4 text-[0.86rem] leading-relaxed text-ink/80">
                    <Save size={16} className="me-2 inline text-olive" />
                    التعديلات كتتحفظ مباشرة فقاعدة البيانات وكتنعكس على الموقع بدون تعديل الكود.
                  </div>
                </div>
              </Panel>
            </div>
          ) : null}

          {tab === "messages" ? (
            <Panel title="رسائل الزبائن">
              <div className="space-y-3">
                {d.messages.map((m: AnyRow) => (
                  <div key={m.id} className="rounded-2xl border border-line bg-sand/25 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-green">{m.name}</div>
                        <div className="mt-1 text-[0.84rem] text-muted">
                          {m.phone} {m.email ? `· ${m.email}` : ""} {m.subject ? `· ${m.subject}` : ""}
                        </div>
                        <p className="mt-2 text-[0.92rem] leading-relaxed text-ink/80">{m.message}</p>
                      </div>
                      <button
                        onClick={() => save("message-delete", m.id, {})}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
                {d.messages.length === 0 ? <p className="text-muted">لا توجد رسائل.</p> : null}
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

import { ArrowIcon } from "@/components/icons";
import { CardSkeletons } from "@/components/live-notice";
import { ProductGrid } from "@/components/product-card";
import { formatNumber } from "@/lib/format";
import { loadCategoryTree, loadProducts } from "@/lib/live";
import { gearFor } from "@/lib/moto/gear";
import { findModel, type MotoModel } from "@/lib/moto/models";
import { productsInCategory } from "@/lib/products";
import { useLive } from "@/lib/use-live";

import { setHash, useHashParams } from "./hash";
import { ModelPicker, stageFor, useStage, VerifyNote } from "./shared";

function loadCatalog() {
  return Promise.all([loadProducts(), loadCategoryTree()] as const);
}

export function PartsGear() {
  const params = useHashParams();
  const model = findModel(params.get("bike") ?? "");
  const { show } = useStage();

  useEffect(() => {
    if (model) show(stageFor(model), { lit: true, scan: true });
  }, [model, show]);

  return (
    <div className="space-y-6">
      <div className="surface rounded-[2rem] p-5 sm:p-6">
        <p className="hud text-[10px] text-fire">Parts & gear</p>
        <h2 className="mt-2 text-2xl font-black">هر چه موتورت لازم دارد</h2>
        <p className="mt-2 text-sm leading-7 text-mute">مشخصات مصرفی موتور برای خرید درست، و گجت‌های موتوتک که به کار همین موتور می‌آیند.</p>
        <div className="mt-5">
          <ModelPicker value={model?.id ?? null} onChange={(id) => setHash({ bike: id })} placeholder="مدل موتورت را انتخاب کن" />
        </div>
      </div>

      {model ? (
        <>
          <Consumables model={model} />
          <Gear model={model} />
          <VerifyNote />
        </>
      ) : (
        <div className="surface rounded-[2rem] px-6 py-16 text-center">
          <p className="text-lg font-bold">اول مدل موتور را انتخاب کن</p>
          <p className="mt-2 text-sm text-mute">روغن، شمع، سایز لاستیک، زنجیر، باتری و گجت‌های مناسب همین‌جا می‌آید.</p>
        </div>
      )}
    </div>
  );
}

function Consumables({ model }: { model: MotoModel }) {
  const c = model.consumables;
  type Item = { label: string; value: React.ReactNode };
  const rows: (Item | null)[] = [
    c.oil
      ? {
          label: "روغن موتور",
          // Grade (Latin) and amount (Persian) are isolated, so bidi never reorders them.
          value: (
            <>
              <bdi dir="ltr">{c.oil}</bdi>
              {c.oilLiters ? <span className="font-normal text-white/60"> · {formatNumber(c.oilLiters)} لیتر</span> : null}
            </>
          ),
        }
      : null,
    c.sparkPlug ? { label: "شمع", value: c.sparkPlug } : null,
    { label: "لاستیک جلو", value: c.tireFront },
    { label: "لاستیک عقب", value: c.tireRear },
    { label: "انتقال قدرت", value: c.drive },
    { label: "باتری", value: c.battery },
  ];
  const items = rows.filter((item): item is Item => item !== null);

  return (
    <div className="surface rounded-[2rem] p-5 sm:p-6">
      <p className="hud text-[10px] text-white/40">Spec sheet · {model.nameEn}</p>
      <dl className="mt-4 grid gap-px overflow-hidden rounded-2xl bg-white/5 sm:grid-cols-2">
        {items.map((item, index) => (
          <div key={item.label} className="row-in bg-carbon p-4" style={{ "--d": `${index * 60}ms` } as React.CSSProperties}>
            <dt className="text-[11px] text-white/45">{item.label}</dt>
            <dd className="mt-1.5 text-sm font-bold leading-6">{typeof item.value === "string" ? <bdi>{item.value}</bdi> : item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Gear({ model }: { model: MotoModel }) {
  const { data, error } = useLive(loadCatalog);
  const picks = gearFor(model);

  return (
    <div className="space-y-8">
      {picks.map((pick, index) => {
        const products = data ? productsInCategory(data[0], data[1], pick.slug).slice(0, 4) : [];
        return (
          <section key={pick.slug} data-reveal style={{ "--d": `${index * 60}ms` } as React.CSSProperties}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-lg font-black">{pick.title}</h3>
                <p className="mt-1 text-xs leading-6 text-white/50">{pick.why}</p>
              </div>
              <a href={`/shop/${pick.slug}/`} className="inline-flex items-center gap-1.5 text-xs text-fire hover:underline">
                همه در فروشگاه
                <ArrowIcon size={12} />
              </a>
            </div>
            {error ? (
              <p className="text-sm text-white/45">فروشگاه در دسترس نیست؛ کمی بعد دوباره امتحان کن.</p>
            ) : !data ? (
              <CardSkeletons count={2} className="!grid-cols-2" />
            ) : products.length > 0 ? (
              <ProductGrid
                products={products}
                columns={products.length >= 4 ? 4 : 3}
                list={{ id: `moto_lab_${pick.slug}`, name: `Moto lab: ${pick.title}` }}
              />
            ) : (
              <p className="rounded-2xl border border-dashed border-white/10 p-5 text-sm text-white/45">
                هنوز کالایی در این دسته نیست. وقتی در ووکامرس اضافه شود، همین‌جا می‌آید.
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

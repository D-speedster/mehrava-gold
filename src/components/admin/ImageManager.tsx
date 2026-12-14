"use client";

import { useActionState, useRef } from "react";
import { ArrowLeft, ArrowRight, Trash2, Upload } from "lucide-react";
import { deleteProductImage, moveProductImage, uploadProductImages } from "@/app/admin/(panel)/products/actions";
import { FormMessage } from "./FormMessage";

interface Image {
  id: number;
  url: string;
}

const iconBtn =
  "w-7 h-7 inline-flex items-center justify-center rounded-md bg-white/90 text-slate-700 shadow-sm hover:bg-white disabled:opacity-30";

export function ImageManager({ productId, images }: { productId: number; images: Image[] }) {
  const [state, upload, pending] = useActionState(uploadProductImages.bind(null, productId), null);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <section className="admin-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading-bold text-slate-900">تصاویر</h2>
          <p className="text-xs text-slate-500 mt-1">تصویر اول، تصویر اصلی محصول است. JPG، PNG یا WebP، هر فایل حداکثر ۵ مگابایت.</p>
        </div>
        <form action={upload}>
          <input
            ref={fileRef}
            type="file"
            name="images"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => e.currentTarget.files?.length && e.currentTarget.form?.requestSubmit()}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{pending ? "در حال آپلود..." : "افزودن تصویر"}</span>
          </button>
        </form>
      </div>

      <FormMessage state={state} />

      {images.length === 0 ? (
        <p className="text-xs text-slate-500">هنوز تصویری ندارد؛ در سایت لوگوی فروشگاه به‌جای آن نمایش داده می‌شود.</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img, i) => (
            <li key={img.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
              <img src={img.url} alt="" className="w-full aspect-square object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 right-1.5 text-[10px] rounded bg-brand-primary text-white px-1.5 py-0.5">اصلی</span>
              )}
              <div className="absolute inset-x-0 bottom-0 p-1.5 flex justify-between gap-1 bg-gradient-to-t from-black/40 to-transparent">
                {/* One form per direction (the clicked button's value is not reliably sent). RTL: earlier is to the right. */}
                <div className="flex gap-1">
                  <form action={moveProductImage}>
                    <input type="hidden" name="imageId" value={img.id} />
                    <input type="hidden" name="dir" value="up" />
                    <button disabled={i === 0} className={iconBtn} aria-label="جلوتر">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                  <form action={moveProductImage}>
                    <input type="hidden" name="imageId" value={img.id} />
                    <input type="hidden" name="dir" value="down" />
                    <button disabled={i === images.length - 1} className={iconBtn} aria-label="عقب‌تر">
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
                <form
                  action={deleteProductImage}
                  onSubmit={(e) => {
                    if (!confirm("این تصویر حذف شود؟")) e.preventDefault();
                  }}
                >
                  <input type="hidden" name="imageId" value={img.id} />
                  <button className={`${iconBtn} hover:text-red-600`} aria-label="حذف تصویر">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

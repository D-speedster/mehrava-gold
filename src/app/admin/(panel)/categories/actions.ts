"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { failure, success, type FormState } from "@/components/admin/form-state";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { categorySchema, toCategoryData } from "@/server/admin/categories";
import { uniqueViolation } from "@/server/admin/products";
import { deleteUpload, saveImage } from "@/server/uploads";

function refresh(categoryId?: number) {
  revalidatePath("/admin/categories");
  if (categoryId) revalidatePath(`/admin/categories/${categoryId}`);
  revalidatePath("/", "layout");
}

/** Remove a replaced category picture from disk unless something else still uses it. */
async function dropImage(url: string | null) {
  if (!url) return;
  const used =
    (await prisma.category.count({ where: { image: url } })) + (await prisma.productImage.count({ where: { url } }));
  if (!used) await deleteUpload(url);
}

export async function saveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const id = Number(formData.get("id")) || null;

  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      fields[key] ??= /[؀-ۿ]/.test(issue.message) ? issue.message : "مقدار معتبر نیست.";
    }
    return failure("لطفاً خطاهای فرم را برطرف کنید.", fields);
  }
  const data = toCategoryData(parsed.data);
  if (!data.slug) return failure("نامک را وارد کنید.", { slug: "از روی نام ساخته نشد؛ دستی وارد کنید." });

  let savedId: number;
  try {
    if (id) {
      savedId = (await prisma.category.update({ where: { id }, data, select: { id: true } })).id;
    } else {
      const last = await prisma.category.aggregate({ _max: { sortOrder: true } });
      savedId = (
        await prisma.category.create({
          data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 },
          select: { id: true },
        })
      ).id;
    }
  } catch (err) {
    const field = uniqueViolation(err);
    if (field === "slug") return failure("این نامک قبلاً استفاده شده است.", { slug: "تکراری است." });
    if (field) return failure("دسته‌ای با این نام وجود دارد.", { name: "تکراری است." });
    throw err;
  }

  refresh(savedId);
  if (!id) redirect(`/admin/categories/${savedId}?created=1`);
  return success("تغییرات ذخیره شد.");
}

export async function uploadCategoryImage(categoryId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return failure("فایلی انتخاب نشده است.");
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { image: true } });
  if (!category) return failure("دسته‌بندی پیدا نشد.");

  const saved = await saveImage(file, `categories/${categoryId}`);
  if (!saved.ok) return failure(saved.error);
  await prisma.category.update({ where: { id: categoryId }, data: { image: saved.url } });
  await dropImage(category.image);
  refresh(categoryId);
  return success("تصویر دسته به‌روز شد.");
}

export async function removeCategoryImage(formData: FormData): Promise<void> {
  await requirePanelUser();
  const id = Number(formData.get("id"));
  const category = await prisma.category.findUnique({ where: { id }, select: { image: true } });
  if (!category?.image) return;
  await prisma.category.update({ where: { id }, data: { image: null } });
  await dropImage(category.image);
  refresh(id);
}

/** Move one step up/down in the storefront menu order. */
export async function moveCategory(formData: FormData): Promise<void> {
  await requirePanelUser();
  const id = Number(formData.get("id"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const all = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true } });
  const i = all.findIndex((c) => c.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await prisma.$transaction(all.map((c, index) => prisma.category.update({ where: { id: c.id }, data: { sortOrder: index } })));
  refresh();
}

/** Only an empty category can be deleted, so no product is left without one by accident. */
export async function deleteCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const id = Number(formData.get("id"));
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) return failure("دسته‌بندی پیدا نشد.");
  if (category._count.products > 0) {
    return failure("این دسته محصول دارد؛ اول محصولاتش را به دسته‌ی دیگری منتقل کنید.");
  }
  await prisma.category.delete({ where: { id } });
  await dropImage(category.image);
  refresh();
  redirect("/admin/categories");
}

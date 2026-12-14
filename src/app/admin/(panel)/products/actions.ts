"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { failure, success, type FormState } from "@/components/admin/form-state";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { parseExactWeight, productSchema, toProductData, uniqueViolation } from "@/server/admin/products";
import { deleteUpload, saveImage } from "@/server/uploads";

const MAX_IMAGES_PER_PRODUCT = 12;

function refresh(productId?: number) {
  revalidatePath("/admin/products");
  if (productId) revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/", "layout");
}

/** Create (no id) or update a product. */
export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const id = Number(formData.get("id")) || null;

  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      // Our own messages are Persian; zod's built-in English ones get a generic text.
      fields[key] ??= /[\u0600-\u06FF]/.test(issue.message) ? issue.message : "مقدار معتبر نیست.";
    }
    return failure("لطفاً خطاهای فرم را برطرف کنید.", fields);
  }

  const data = toProductData(parsed.data);
  if (data.categoryId !== null && !(await prisma.category.findUnique({ where: { id: data.categoryId } }))) {
    return failure("دسته‌بندی انتخاب‌شده وجود ندارد.", { categoryId: "دسته‌بندی معتبر نیست." });
  }

  let savedId: number;
  try {
    savedId = id
      ? (await prisma.product.update({ where: { id }, data, select: { id: true } })).id
      : (await prisma.product.create({ data, select: { id: true } })).id;
  } catch (err) {
    const field = uniqueViolation(err);
    if (field === "sku") return failure("این کد محصول قبلاً ثبت شده است.", { sku: "تکراری است." });
    if (field === "slug") return failure("این نامک قبلاً استفاده شده است.", { slug: "تکراری است." });
    throw err;
  }

  refresh(savedId);
  if (!id) redirect(`/admin/products/${savedId}?created=1`);
  return success("تغییرات ذخیره شد.");
}

/** Inline exact-weight edit from the product list. "" clears the exact weight. */
export async function setProductWeight(productId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const raw = formData.get("weight");
  if (typeof raw !== "string") return failure("وزن ارسال نشد.");
  const parsed = parseExactWeight(raw);
  if (!parsed.ok) return failure("وزن معتبر نیست (۰ تا ۱۰۰۰ گرم).");
  await prisma.product.update({ where: { id: productId }, data: { weightGrams: parsed.value } });
  refresh(productId);
  return success(parsed.value === null ? "وزن دقیق حذف شد." : "ذخیره شد.");
}

export async function uploadProductImages(productId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requirePanelUser();
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return failure("فایلی انتخاب نشده است.");

  const existing = await prisma.productImage.aggregate({
    where: { productId },
    _count: true,
    _max: { sortOrder: true },
  });
  if (existing._count + files.length > MAX_IMAGES_PER_PRODUCT) {
    return failure(`هر محصول حداکثر ${toPersianDigits(MAX_IMAGES_PER_PRODUCT)} تصویر می‌تواند داشته باشد.`);
  }

  const errors: string[] = [];
  let order = (existing._max.sortOrder ?? -1) + 1;
  let added = 0;
  for (const file of files) {
    const saved = await saveImage(file, `products/${productId}`);
    if (!saved.ok) {
      errors.push(saved.error);
      continue;
    }
    await prisma.productImage.create({ data: { productId, url: saved.url, sortOrder: order++ } });
    added++;
  }

  refresh(productId);
  if (errors.length) {
    return failure(`${added ? `${toPersianDigits(added)} تصویر اضافه شد. ` : ""}${errors.join(" ")}`);
  }
  return success(`${toPersianDigits(added)} تصویر اضافه شد.`);
}

export async function deleteProductImage(formData: FormData): Promise<void> {
  await requirePanelUser();
  const imageId = Number(formData.get("imageId"));
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) return;
  await prisma.productImage.delete({ where: { id: imageId } });
  // Only uploaded files are removed from disk; seeded images in public/ stay.
  const stillUsed = await prisma.productImage.count({ where: { url: image.url } });
  if (!stillUsed) await deleteUpload(image.url);
  refresh(image.productId);
}

/** Move an image one step earlier/later; the first image is the product's main picture. */
export async function moveProductImage(formData: FormData): Promise<void> {
  await requirePanelUser();
  const imageId = Number(formData.get("imageId"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image) return;

  const images = await prisma.productImage.findMany({
    where: { productId: image.productId },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  const i = images.findIndex((img) => img.id === imageId);
  const j = i + dir;
  if (j < 0 || j >= images.length) return;
  [images[i], images[j]] = [images[j], images[i]];

  await prisma.$transaction(
    images.map((img, index) => prisma.productImage.update({ where: { id: img.id }, data: { sortOrder: index } })),
  );
  refresh(image.productId);
}

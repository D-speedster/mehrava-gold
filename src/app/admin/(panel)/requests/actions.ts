"use server";

import { revalidatePath } from "next/cache";
import type { InquiryStatus, UsedGoldStatus } from "@prisma/client";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { INQUIRY_STATUS_LABELS, USED_GOLD_STATUS_LABELS } from "@/server/admin/requests";

export async function setInquiryStatus(formData: FormData): Promise<void> {
  await requirePanelUser();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status")) as InquiryStatus;
  if (!Number.isSafeInteger(id) || !(status in INQUIRY_STATUS_LABELS)) return;
  await prisma.inquiry.updateMany({ where: { id }, data: { status } });
  revalidatePath("/admin/requests");
  revalidatePath("/admin");
}

export async function setUsedGoldStatus(formData: FormData): Promise<void> {
  const user = await requirePanelUser();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status")) as UsedGoldStatus;
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;
  if (!Number.isSafeInteger(id) || !(status in USED_GOLD_STATUS_LABELS)) return;

  const current = await prisma.usedGoldRequest.findUnique({ where: { id }, select: { status: true } });
  if (!current) return;
  if (current.status === status && !note) return;

  await prisma.$transaction([
    prisma.usedGoldRequest.update({ where: { id }, data: { status } }),
    prisma.usedGoldEvent.create({
      data: {
        requestId: id,
        type: current.status === status ? "note" : "status",
        fromStatus: current.status,
        toStatus: status,
        note,
        actorId: user.id,
      },
    }),
  ]);
  revalidatePath("/admin/used-gold");
  revalidatePath("/admin");
}

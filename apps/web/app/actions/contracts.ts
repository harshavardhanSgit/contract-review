"use server";

import * as z from "zod";
import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/session";

const NewContractSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Give the contract a title." })
    .max(200, { error: "Title: at most 200 characters." }),
});

export type NewContractState = { message?: string; ok?: boolean } | undefined;

export async function createContract(
  prevState: NewContractState,
  formData: FormData,
): Promise<NewContractState> {
  // 1. Viewers can only look. Admins and reviewers can add contracts.
  const me = await requireRole("ADMIN", "REVIEWER");

  // 2. Check the input.
  const parsed = NewContractSchema.safeParse({ title: formData.get("title") });
  if (!parsed.success) {
    return { message: parsed.error.issues[0].message };
  }

  // 3. The organisation and the uploader come from the session, never from the form.
  //    Every new contract starts at INTAKE (the default in the schema).
  await db.contract.create({
    data: {
      title: parsed.data.title,
      organisationId: me.organisationId,
      uploadedById: me.id,
    },
  });

  // 4. Re-render the page so the new contract shows at the top.
  refresh();
  return { ok: true, message: "Contract added." };
}

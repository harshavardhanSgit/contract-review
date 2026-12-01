"use server";

import * as z from "zod";
import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/session";
import { canMove } from "@/lib/contracts/stages";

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

const STAGES = ["INTAKE", "AI_REVIEW", "HUMAN_REVIEW", "APPROVED"] as const;

const MoveContractSchema = z.object({
  contractId: z.uuid({ error: "Unknown contract." }),
  from: z.enum(STAGES, { error: "Unknown stage." }),
  to: z.enum(STAGES, { error: "Unknown stage." }),
});

export type MoveContractState = { message?: string } | undefined;

export async function moveContract(
  prevState: MoveContractState,
  formData: FormData,
): Promise<MoveContractState> {
  // 1. Viewers can only look. Admins and reviewers can move contracts.
  const me = await requireRole("ADMIN", "REVIEWER");

  // 2. Check the input. "from" is the stage the user saw; "to" is the button they clicked.
  const parsed = MoveContractSchema.safeParse({
    contractId: formData.get("contractId"),
    from: formData.get("from"),
    to: formData.get("to"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0].message };
  }
  const { contractId, from, to } = parsed.data;

  // 3. The state machine: refuse any move that isn't in ALLOWED_MOVES (e.g. Intake → Approved).
  if (!canMove(from, to)) {
    return { message: "That move isn't allowed." };
  }

  // 4. Check and write in ONE statement. The row only changes if it is
  //    (a) this contract, (b) in MY organisation, and (c) still at the stage the user saw.
  //    If two people click at the same time, only the first one matches.
  const result = await db.contract.updateMany({
    where: { id: contractId, organisationId: me.organisationId, stage: from },
    data: { stage: to },
  });

  if (result.count === 0) {
    return { message: "Someone already moved this contract, or it isn't yours. Refresh the page." };
  }

  // 5. Re-render the page so the new stage shows.
  refresh();
  return undefined;
}

"use client";

import { useActionState } from "react";
import { moveContract } from "@/app/actions/contracts";
import { ALLOWED_MOVES, STAGE_LABEL } from "@/lib/contracts/stages";
import type { ContractStage } from "@/app/generated/prisma/client";

export function MoveStageForm({ contractId, stage }: { contractId: string; stage: ContractStage }) {
  const [state, action, pending] = useActionState(moveContract, undefined);

  // One button per allowed move. Approved has none, so nothing shows.
  const moves = ALLOWED_MOVES[stage];
  if (moves.length === 0) return null;

  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <input type="hidden" name="contractId" value={contractId} />
      <input type="hidden" name="from" value={stage} />
      <div className="flex gap-2">
        {moves.map((to) => (
          // The clicked button's name/value ("to" = the new stage) is sent with the form.
          <button
            key={to}
            name="to"
            value={to}
            disabled={pending}
            className="rounded bg-zinc-900 px-2 py-1 text-sm text-white disabled:opacity-50"
          >
            → {STAGE_LABEL[to]}
          </button>
        ))}
      </div>
      {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
    </form>
  );
}

import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { STAGE_LABEL } from "@/lib/contracts/stages";
import { NewContractForm } from "./new-contract-form";
import { MoveStageForm } from "./move-stage-form";

export default function ContractsPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col gap-6 px-6 py-24">
      <h1 className="text-2xl font-semibold">Contracts</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading contracts...</p>}>
        <ContractList />
      </Suspense>
    </main>
  );
}

// Reads the login cookie, so it sits inside <Suspense>.
async function ContractList() {
  const me = await requireUser();

  // Only MY organisation's contracts, newest first.
  // This is exactly the shape of our index: (organisationId, createdAt).
  const contracts = await db.contract.findMany({
    where: { organisationId: me.organisationId },
    select: {
      id: true,
      title: true,
      stage: true,
      createdAt: true,
      uploadedBy: { select: { email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      {/* Hiding the form is only for convenience. The real check is inside createContract(). */}
      {me.role !== "VIEWER" && <NewContractForm />}
      <p className="text-sm text-zinc-500">{contracts.length} { contracts.length === 1 ? "contract" : "contracts"}</p>
      {contracts.length === 0 ? (
        <p className="text-zinc-500">No contracts yet.</p>
      ) : (
        <ul className="flex flex-col divide-y rounded border">
          {contracts.map((contract) => (
            <li key={contract.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex flex-col">
                <span className="font-medium">{contract.title}</span>
                <span className="text-sm text-zinc-500">
                  {contract.uploadedBy.email} ·{" "}
                  {contract.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="rounded border px-2 py-1 text-sm">{STAGE_LABEL[contract.stage]}</span>
                {me.role !== "VIEWER" && (
                  <MoveStageForm key={contract.stage} contractId={contract.id} stage={contract.stage} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

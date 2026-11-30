"use client";

import { useActionState } from "react";
import { createContract } from "@/app/actions/contracts";

export function NewContractForm() {
  const [state, action, pending] = useActionState(createContract, undefined);

  return (
    <form action={action} className="flex flex-col gap-3 rounded border p-4">
      <h2 className="font-semibold">Add a contract</h2>
      <label className="flex flex-col gap-1">
        Title
        <input
          name="title"
          required
          maxLength={200}
          placeholder="e.g. Acme supplier agreement"
          className="rounded border px-3 py-2"
        />
      </label>
      <p className="text-sm text-zinc-500">PDF upload comes later. For now, just the title.</p>

      {state?.message && (
        <p
          className={
            state.ok
              ? "text-sm text-green-700 dark:text-green-400"
              : "text-sm text-red-600"
          }
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {pending ? "Adding..." : "Add contract"}
      </button>
    </form>
  );
}

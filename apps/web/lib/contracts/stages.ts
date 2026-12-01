import type { ContractStage } from "@/app/generated/prisma/client";

export const STAGE_LABEL: Record<ContractStage, string> = {
  INTAKE: "Intake",
  AI_REVIEW: "AI review",
  HUMAN_REVIEW: "Human review",
  APPROVED: "Approved",
};

export const ALLOWED_MOVES: Record<ContractStage, ContractStage[]> = {
  INTAKE: ["AI_REVIEW"],
  AI_REVIEW: ["HUMAN_REVIEW"],
  HUMAN_REVIEW: ["APPROVED"],
  APPROVED: [],
};

export function canMove(from: ContractStage, to: ContractStage) {
  return ALLOWED_MOVES[from].includes(to);
}

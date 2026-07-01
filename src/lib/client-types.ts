import type { ChatReply, Diagnosis, ReturnTaskInput, Scenario, TaskStatus } from "@/lib/task-schema";
import type { ChecklistItem } from "@/lib/task-checklist";

export type ReturnTask = {
  id: string;
  title: string;
  platform: string;
  status: TaskStatus;
  input: ReturnTaskInput;
  diagnosis?: Diagnosis;
  scenario?: Scenario;
  checklistItems?: ChecklistItem[];
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type Entitlement = {
  active?: boolean;
  grantsScenario?: boolean;
  grantsFollowUp?: boolean;
  chatTurnsGranted?: number;
  chatTurnsUsed?: number;
};

export type TaskDetailResponse = {
  task: ReturnTask;
  entitlements: Record<string, Entitlement>;
};

export type ConversationItem = {
  role: "user" | "assistant";
  text: string;
  reply?: ChatReply;
};

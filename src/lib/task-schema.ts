import { z } from "zod";

export const returnReasonValues = [
  "defective",
  "not_as_described",
  "wrong_item",
  "simple_change",
  "size_or_color",
  "late_delivery",
  "other"
] as const;

export const returnTaskInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  platform: z.string().trim().min(1).max(100),
  purchaseChannel: z.enum(["online", "offline"]),
  productCategory: z.string().trim().min(1).max(100),
  purchaseAmount: z.number().min(0).max(100000000),
  purchaseDate: z.string().trim().max(20),
  receivedDate: z.string().trim().max(20),
  returnRequestDate: z.string().trim().max(20),
  returnReason: z.enum(returnReasonValues),
  reasonDetail: z.string().trim().min(1).max(2000),
  itemCondition: z.enum(["unused", "tried_only", "used", "unknown"]),
  tagStatus: z.enum(["intact", "removed", "not_applicable", "unknown"]),
  packagingStatus: z.enum(["intact", "opened", "damaged", "not_applicable", "unknown"]),
  customMade: z.boolean(),
  digitalContent: z.boolean(),
  digitalContentUsed: z.boolean(),
  perishable: z.boolean(),
  hygieneSealed: z.boolean(),
  hygieneSealBroken: z.boolean(),
  sellerResponse: z.string().trim().max(2000),
  sellerStatus: z.enum(["not_contacted", "pending", "refused", "partially_accepted", "accepted"]),
  evidence: z.array(z.enum(["order", "photos", "product_page", "seller_messages", "inspection_result"])).max(5),
  desiredOutcome: z.enum(["full_refund", "exchange", "repair", "partial_refund"])
});

export type ReturnTaskInput = z.infer<typeof returnTaskInputSchema>;

export const diagnosisSchema = z.object({
  estimatedProbability: z.number().int().min(5).max(95),
  level: z.enum(["높음", "보통", "낮음"]),
  confidence: z.enum(["높음", "보통", "낮음"]),
  scoreBasis: z.array(z.object({ label: z.string(), impact: z.number().int() })),
  summary: z.string(),
  favorableFacts: z.array(z.string()),
  riskFacts: z.array(z.string()),
  missingInformation: z.array(z.string()),
  nextActions: z.array(z.string()),
  disclaimer: z.string()
});

export type Diagnosis = z.infer<typeof diagnosisSchema>;

export const diagnosisAiSchema = z.object({
  summary: z.string(),
  favorableFacts: z.array(z.string()),
  riskFacts: z.array(z.string()),
  missingInformation: z.array(z.string()),
  nextActions: z.array(z.string())
});

export const diagnosisAiJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "favorableFacts", "riskFacts", "missingInformation", "nextActions"],
  properties: {
    summary: { type: "string" },
    favorableFacts: { type: "array", items: { type: "string" } },
    riskFacts: { type: "array", items: { type: "string" } },
    missingInformation: { type: "array", items: { type: "string" } },
    nextActions: { type: "array", items: { type: "string" } }
  }
} as const;

export const scenarioSchema = z.object({
  objective: z.string(),
  openingScript: z.string(),
  keyFacts: z.array(z.string()),
  callFlow: z.array(z.object({ stage: z.string(), say: z.string(), purpose: z.string() })),
  objectionResponses: z.array(z.object({ objection: z.string(), reply: z.string() })),
  finishChecklist: z.array(z.string()),
  followUpMessage: z.string(),
  warnings: z.array(z.string())
});

export type Scenario = z.infer<typeof scenarioSchema>;

export const scenarioJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["objective", "openingScript", "keyFacts", "callFlow", "objectionResponses", "finishChecklist", "followUpMessage", "warnings"],
  properties: {
    objective: { type: "string" },
    openingScript: { type: "string" },
    keyFacts: { type: "array", items: { type: "string" } },
    callFlow: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["stage", "say", "purpose"],
        properties: { stage: { type: "string" }, say: { type: "string" }, purpose: { type: "string" } }
      }
    },
    objectionResponses: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["objection", "reply"],
        properties: { objection: { type: "string" }, reply: { type: "string" } }
      }
    },
    finishChecklist: { type: "array", items: { type: "string" } },
    followUpMessage: { type: "string" },
    warnings: { type: "array", items: { type: "string" } }
  }
} as const;

export const chatReplySchema = z.object({
  situationSummary: z.string(),
  nextGoal: z.string(),
  recommendedReply: z.string(),
  softReply: z.string(),
  firmReply: z.string(),
  pauseReply: z.string(),
  checklistUpdates: z.array(z.string()),
  warning: z.string()
});

export type ChatReply = z.infer<typeof chatReplySchema>;

export const chatReplyJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["situationSummary", "nextGoal", "recommendedReply", "softReply", "firmReply", "pauseReply", "checklistUpdates", "warning"],
  properties: {
    situationSummary: { type: "string" },
    nextGoal: { type: "string" },
    recommendedReply: { type: "string" },
    softReply: { type: "string" },
    firmReply: { type: "string" },
    pauseReply: { type: "string" },
    checklistUpdates: { type: "array", items: { type: "string" } },
    warning: { type: "string" }
  }
} as const;

export const taskStatusValues = [
  "draft",
  "diagnosed",
  "preparing",
  "contacted",
  "waiting_seller",
  "approved",
  "return_shipping",
  "refund_pending",
  "completed",
  "closed"
] as const;

export const taskPatchSchema = z.object({
  status: z.enum(taskStatusValues).optional(),
  note: z.string().trim().max(1000).optional(),
  checklistItemId: z.string().trim().min(1).max(80).optional(),
  checklistCompleted: z.boolean().optional()
}).refine((value) => (
  (value.checklistItemId === undefined && value.checklistCompleted === undefined) ||
  (value.checklistItemId !== undefined && value.checklistCompleted !== undefined)
), {
  message: "체크리스트 항목과 완료 여부를 함께 보내 주세요."
});

export type TaskStatus = (typeof taskStatusValues)[number];
export type PurchaseOptionCode = "scenario" | "live_chat" | "complete";

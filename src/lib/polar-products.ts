import type { PurchaseOptionCode } from "@/lib/task-schema";

export type PurchaseOption = {
  code: PurchaseOptionCode;
  name: string;
  description: string;
  productId: string;
  chatTurns: number;
  grantsScenario: boolean;
  grantsFollowUp: boolean;
};

const productEnvByCode: Record<PurchaseOptionCode, string> = {
  scenario: "POLAR_PRODUCT_SCENARIO_ID",
  live_chat: "POLAR_PRODUCT_LIVE_CHAT_ID",
  complete: "POLAR_PRODUCT_COMPLETE_ID"
};

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name}가 설정되지 않았습니다.`);
  return value;
}

export function getPurchaseOption(code: PurchaseOptionCode): PurchaseOption {
  const productId = requiredEnv(productEnvByCode[code]);
  const options: Record<PurchaseOptionCode, Omit<PurchaseOption, "productId">> = {
    scenario: {
      code: "scenario",
      name: "맞춤 반품 시나리오",
      description: "통화 흐름, 거절 대응, 후속 메시지",
      chatTurns: 0,
      grantsScenario: true,
      grantsFollowUp: true
    },
    live_chat: {
      code: "live_chat",
      name: "실시간 답변 코치",
      description: "판매자 답변 입력 시 다음 문장 30회",
      chatTurns: 30,
      grantsScenario: false,
      grantsFollowUp: false
    },
    complete: {
      code: "complete",
      name: "끝까지 반품 패키지",
      description: "시나리오 + 실시간 답변 50회 + 후속 문서",
      chatTurns: 50,
      grantsScenario: true,
      grantsFollowUp: true
    }
  };
  return { ...options[code], productId };
}

export function getOptionByProductId(productId: string) {
  const code = (Object.entries(productEnvByCode) as Array<[PurchaseOptionCode, string]>)
    .find(([, envName]) => process.env[envName] === productId)?.[0];
  return code ? getPurchaseOption(code) : undefined;
}

import { Polar } from "@polar-sh/sdk";

const server =
  process.env.POLAR_SERVER === "production" ? "production" : "sandbox";

let client: Polar | null = null;

export function getPolar() {
  if (client) return client;

  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("POLAR_ACCESS_TOKEN이 설정되지 않았습니다.");
  }

  client = new Polar({
    accessToken,
    server
  });

  return client;
}

export const polarServer = server;

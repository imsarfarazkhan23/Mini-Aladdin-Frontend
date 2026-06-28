/**
 * lib/api.ts — Talks to the live calculate-var Supabase Edge Function.
 *
 * Uses the public anon key, which is safe to expose in browser code —
 * it has no privileges beyond what Row Level Security policies allow.
 */

export interface PositionInput {
  symbol: string;
  coingeckoId: string;
  quantity: number;
}

export interface VaRResponse {
  portfolioValueUsd: number;
  varAmountUsd: number;
  varPercentage: number;
  confidenceLevel: number;
  timeHorizonDays: number;
  expectedPnlUsd: number;
  worstCaseLossUsd: number;
  numSimulations: number;
  perAssetContribution: Record<string, number>;
  histogramData: number[];
  dataSource: string;
}

export interface VaRRequestOptions {
  confidenceLevel?: 0.9 | 0.95 | 0.99;
  timeHorizonDays?: 1 | 7 | 30;
  lookbackDays?: number;
  numSimulations?: number;
}

export class ApiError extends Error {}

export async function calculateVar(
  positions: PositionInput[],
  options: VaRRequestOptions = {}
): Promise<VaRResponse> {
  const functionUrl = process.env.NEXT_PUBLIC_CALCULATE_VAR_FUNCTION_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!functionUrl || !anonKey) {
    throw new ApiError(
      "Missing NEXT_PUBLIC_CALCULATE_VAR_FUNCTION_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY env vars"
    );
  }

  const response = await fetch(functionUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      positions,
      confidenceLevel: options.confidenceLevel ?? 0.95,
      timeHorizonDays: options.timeHorizonDays ?? 1,
      lookbackDays: options.lookbackDays ?? 90,
      numSimulations: options.numSimulations ?? 10000,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error ?? `Request failed with status ${response.status}`);
  }

  return data as VaRResponse;
}

import { useQuery } from "@tanstack/react-query";
import { getAccessToken, fetchHistoricalData } from "@/lib/arduinoApi";
import { getCredentials } from "@/lib/credentials";

type Period = "30m" | "6h" | "2d";

export interface DataPoint {
  time: number;
  value: number;
}

function getDateRange(period: Period): { from: Date; to: Date } {
  const to = new Date();
  const ms =
    period === "30m" ? 30 * 60 * 1000
    : period === "6h" ? 6 * 60 * 60 * 1000
    : 2 * 24 * 60 * 60 * 1000;
  return { from: new Date(to.getTime() - ms), to };
}

async function fetchHistory(period: Period): Promise<DataPoint[]> {
  const { clientId, clientSecret, thingId } = await getCredentials();
  if (!clientId || !clientSecret || !thingId) return [];
  const token = await getAccessToken(clientId, clientSecret);
  const { from, to } = getDateRange(period);
  return fetchHistoricalData(token, thingId, from, to);
}

export function useHistoricalData(period: Period, enabled = true) {
  const staleTime = period === "6h" ? 60_000 : 300_000;
  const refetchInterval = period === "6h" ? 120_000 : 600_000;

  return useQuery({
    queryKey: ["historical-data", period],
    queryFn: () => fetchHistory(period),
    enabled: period !== "30m" && enabled,
    staleTime,
    retry: 1,
    retryDelay: 5000,
    refetchInterval,
  });
}

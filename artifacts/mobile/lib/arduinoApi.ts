import axios from 'axios';

const ARDUINO_API_BASE = 'https://api2.arduino.cc/iot';

export const getAccessToken = async (clientId: string, clientSecret: string) => {
  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', clientId);
  params.append('client_secret', clientSecret);
  params.append('audience', ARDUINO_API_BASE);

  const response = await axios.post(`${ARDUINO_API_BASE}/v1/clients/token`, params.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  return response.data.access_token as string;
};

export const fetchSensorData = async (token: string, thingId: string) => {
  const response = await axios.get(
    `${ARDUINO_API_BASE}/v2/things/${thingId}/properties`,
    {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    }
  );

  return response.data;
};

export const fetchHistoricalData = async (
  token: string,
  thingId: string,
  from: Date,
  to: Date
): Promise<{ time: number; value: number }[]> => {
  try {
    // Fetch all properties to find the 'distancia' property ID
    const props = await fetchSensorData(token, thingId);
    let list = props;
    if (props && Array.isArray(props.data)) list = props.data;
    if (props && Array.isArray(props.properties)) list = props.properties;
    if (!Array.isArray(list)) return [];

    const distanciaProp = list.find(
      (p: any) => ['distancia', 'distance', 'Distancia', 'Distance'].includes(p.name || p.variable_name || p.variable)
    );
    if (!distanciaProp?.id) {
      console.warn('[Arduino] Propriedade distancia não encontrada. Propriedades disponíveis:', list.map((p: any) => p.name || p.variable_name || p.variable));
      return [];
    }

    const response = await axios.get(
      `${ARDUINO_API_BASE}/v2/things/${thingId}/properties/${distanciaProp.id}/timeseries`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          from: from.toISOString(),
          to: to.toISOString(),
          limit: 1000,
        },
        timeout: 30000,
      }
    );

    // Arduino API returns { data: [...] } or direct array
    const raw = response.data?.data ?? response.data ?? [];
    const points: { time: number; value: number }[] = [];

    for (const item of Array.isArray(raw) ? raw : []) {
      // Timestamp can be in 'time', 'timestamp', or 'date' fields
      const tsRaw = item.time ?? item.timestamp ?? item.date ?? null;
      const ts = tsRaw ? new Date(tsRaw).getTime() : 0;
      // Value can be in 'value', 'avg', 'mean', or 'v' fields
      const val = parseFloat(item.value ?? item.avg ?? item.mean ?? item.v ?? 0);
      if (ts && !isNaN(ts) && !isNaN(val)) {
        points.push({ time: ts, value: Math.round(val * 100) / 100 });
      }
    }

    console.log(`[Arduino] Histórico ${from.toISOString()} → ${to.toISOString()}: ${points.length} pontos`);
    return points.sort((a, b) => a.time - b.time);
  } catch (err: any) {
    console.warn('[Arduino] Erro ao buscar histórico:', err?.response?.data ?? err?.message ?? err);
    return [];
  }
};

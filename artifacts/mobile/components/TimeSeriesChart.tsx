import React, { useMemo } from "react";
import { View, Text, Dimensions } from "react-native";
import Svg, { Path, Line, Text as SvgText, Defs, LinearGradient, Stop } from "react-native-svg";
import type { DataPoint } from "@/context/AppContext";

interface Props {
  data: DataPoint[];
  alertThreshold?: number;
  maxDepth?: number;
  height?: number;
}

function formatLabel(ts: number): string {
  const d = new Date(ts);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

export function TimeSeriesChart({ data, alertThreshold, maxDepth, height = 170 }: Props) {
  const screenWidth = Dimensions.get("window").width;
  const width = screenWidth - 40;

  const PAD_LEFT = 34;
  const PAD_RIGHT = 8;
  const PAD_TOP = 8;
  const PAD_BOTTOM = 24;
  const chartW = width - PAD_LEFT - PAD_RIGHT;
  const chartH = height - PAD_TOP - PAD_BOTTOM;

  const { path, fillPath, minVal, maxVal } = useMemo(() => {
    if (data.length < 2)
      return { path: "", fillPath: "", minVal: 0, maxVal: 200 };

    const vals = data.map((d) => d.value);
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const pad = Math.max(8, (rawMax - rawMin) * 0.18);
    const minVal = Math.max(0, rawMin - pad);
    const maxVal = Math.min(220, rawMax + pad);
    const range = maxVal - minVal || 1;

    const toX = (i: number) => PAD_LEFT + (i / (data.length - 1)) * chartW;
    const toY = (v: number) => PAD_TOP + (1 - (v - minVal) / range) * chartH;

    const points = data.map((d, i) => ({ x: toX(i), y: toY(d.value) }));

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpx = (prev.x + curr.x) / 2;
      d += ` C ${cpx} ${prev.y} ${cpx} ${curr.y} ${curr.x} ${curr.y}`;
    }

    const last = points[points.length - 1];
    const first = points[0];
    const bottomY = PAD_TOP + chartH;
    const fillD = `${d} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;

    return { path: d, fillPath: fillD, minVal, maxVal };
  }, [data, chartW, chartH]);

  if (data.length < 2) {
    let title: string;
    let subtitle: string | null = null;
    title = "Aguardando leituras do sensor...";
    return (
      <View style={{ height }} className="items-center justify-center gap-1">
        <Text className="text-app-muted text-sm" style={{ fontFamily: "Inter_400Regular" }}>
          {title}
        </Text>

      </View>
    );
  }

  const range = maxVal - minVal || 1;

  // Alert threshold line position
  const threshY =
    alertThreshold !== undefined
      ? PAD_TOP + (1 - (alertThreshold - minVal) / range) * chartH
      : null;

  // X ticks: 5 evenly spaced
  const numTicks = Math.min(5, data.length);
  const xTicks = numTicks <= 1
    ? [0]
    : Array.from({ length: numTicks }, (_, i) => Math.round(i * (data.length - 1) / (numTicks - 1)));
  // Y ticks: 3 values
  const yLabels = [maxVal, parseFloat(((maxVal + minVal) / 2).toFixed(2)), minVal];

  return (
    <View style={{ height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1A2E4A" stopOpacity={0.15} />
            <Stop offset="1" stopColor="#1A2E4A" stopOpacity={0.0} />
          </LinearGradient>
        </Defs>

        {/* Area fill */}
        <Path d={fillPath} fill="url(#areaGrad)" />

        {/* Line */}
        <Path
          d={path}
          stroke="#1A2E4A"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Alert threshold line */}
        {threshY !== null && threshY !== undefined && threshY >= PAD_TOP && threshY <= PAD_TOP + chartH && (
          <>
            <Line
              x1={PAD_LEFT}
              y1={threshY}
              x2={PAD_LEFT + chartW}
              y2={threshY}
              stroke="#F59E0B"
              strokeWidth={1}
              strokeDasharray="5,4"
            />
          </>
        )}

        {/* Y axis labels */}
        {yLabels.map((val, i) => {
          const y = PAD_TOP + ((maxVal - val) / range) * chartH;
          return (
            <SvgText
              key={`y-${i}`}
              x={PAD_LEFT - 5}
              y={y + 4}
              textAnchor="end"
              fontSize={9}
              fill="#94A3B8"
              fontFamily="Inter_400Regular"
            >
              {val.toFixed(2)}
            </SvgText>
          );
        })}

        {/* X axis labels */}
        {xTicks.map((idx, tickIdx) => {
          const pt = data[idx];
          if (!pt) return null;
          const x = PAD_LEFT + (idx / (data.length - 1)) * chartW;
          const anchor = tickIdx === 0 ? "start" : tickIdx === xTicks.length - 1 ? "end" : "middle";
          return (
            <SvgText
              key={`x-${idx}`}
              x={x}
              y={height - 5}
              textAnchor={anchor}
              fontSize={9}
              fill="#94A3B8"
              fontFamily="Inter_400Regular"
            >
              {formatLabel(pt.time)}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}

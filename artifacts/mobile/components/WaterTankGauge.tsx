import React from "react";
import { View, Text } from "react-native";
import Svg, { Rect, Line, Path, Defs, LinearGradient, Stop } from "react-native-svg";
import { cn } from "@/lib/utils";

interface Props {
  distance: number;
  maxDepth: number;
  alertThreshold: number;
  alert: boolean;
}

const TANK_W = 64;
const TANK_H = 210;
const CORNER = 10;
const PAD = 3;

export function WaterTankGauge({ distance, maxDepth, alertThreshold, alert }: Props) {
  const waterLevel = maxDepth - distance;
  const fillPct = Math.max(0, Math.min(1, waterLevel / maxDepth));

  const isWarning = distance <= alertThreshold * 1.5;
  const fillColor = alert ? "#DC2626" : isWarning ? "#F59E0B" : "#1A2E4A";
  const fillColorLight = alert ? "#FCA5A5" : isWarning ? "#FCD34D" : "#93C5FD";

  const innerW = TANK_W - PAD * 2;
  const innerH = TANK_H - PAD * 2;
  const fillH = Math.max(0, innerH * fillPct);
  const fillY = PAD + innerH - fillH;

  const badgeColor = alert ? "bg-critical-muted" : isWarning ? "bg-warning-muted" : "bg-safe-muted";
  const textColor = alert ? "text-critical" : isWarning ? "text-warning" : "text-safe";
  const label = alert ? "ALERTA" : isWarning ? "ATENÇÃO" : "NORMAL";

  // Water surface wave path (subtle)
  const waveY = fillY;
  const wavePath =
    fillPct > 0.02
      ? `M ${PAD + 2} ${waveY} Q ${PAD + innerW * 0.25} ${waveY - 4} ${PAD + innerW * 0.5} ${waveY} Q ${PAD + innerW * 0.75} ${waveY + 4} ${PAD + innerW - 2} ${waveY} L ${PAD + innerW - 2} ${PAD + innerH - CORNER} Q ${PAD + innerW - 2} ${PAD + innerH} ${PAD + innerW - 2 - CORNER} ${PAD + innerH} L ${PAD + 2 + CORNER} ${PAD + innerH} Q ${PAD + 2} ${PAD + innerH} ${PAD + 2} ${PAD + innerH - CORNER} Z`
      : "";

  // Level tick marks at 25%, 50%, 75% (from top in tank coords)
  const ticks = [0.25, 0.5, 0.75];

  return (
    <View className="items-center" style={{ width: TANK_W + 24 }}>
      <Svg width={TANK_W} height={TANK_H}>
        <Defs>
          <LinearGradient id="fillGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fillColorLight} stopOpacity={0.6} />
            <Stop offset="1" stopColor={fillColor} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        {/* Tank container */}
        <Rect
          x={PAD}
          y={PAD}
          width={innerW}
          height={innerH}
          rx={CORNER}
          fill="#F0F2F5"
          stroke="#CBD5E1"
          strokeWidth={1.5}
        />

        {/* Fill */}
        {fillPct > 0.02 && (
          <Path d={wavePath} fill="url(#fillGrad)" />
        )}

        {/* Alert threshold marker */}
        {(() => {
          const thresholdPct = (maxDepth - alertThreshold) / maxDepth;
          const threshY = PAD + innerH * (1 - thresholdPct);
          return (
            <>
              <Line
                x1={PAD}
                y1={threshY}
                x2={PAD + innerW}
                y2={threshY}
                stroke="#F59E0B"
                strokeWidth={1.5}
                strokeDasharray="4,3"
              />
            </>
          );
        })()}

        {/* Level tick marks on right side */}
        {ticks.map((pct) => {
          const y = PAD + innerH * (1 - pct);
          return (
            <Line
              key={pct}
              x1={PAD + innerW - 10}
              y1={y}
              x2={PAD + innerW}
              y2={y}
              stroke="#94A3B8"
              strokeWidth={1}
            />
          );
        })}
      </Svg>

      {/* Level label */}
      <View className={cn("mt-2 px-2.5 py-1 rounded-full", badgeColor)}>
        <Text
          className={cn("text-xs", textColor)}
          style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.2 }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

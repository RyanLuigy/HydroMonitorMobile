import React, { useEffect, useRef } from "react";
import { View, Text, Animated } from "react-native";
import Svg, { Path } from "react-native-svg";
import { cn } from "@/lib/utils";

interface Props {
  distance: number;
  maxDepth: number;
  alertThreshold: number;
  alert: boolean;
  size?: number;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export function LevelGauge({
  distance,
  maxDepth,
  alertThreshold,
  alert,
  size = 240,
}: Props) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (alert) {
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
        ])
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      glowAnim.setValue(0);
    }
    return () => loopRef.current?.stop();
  }, [alert]);

  const waterLevel = maxDepth - distance;
  const fillPct = Math.max(0, Math.min(1, waterLevel / maxDepth));

  const START_ANGLE = 150;
  const END_ANGLE = 390;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) * 0.72;
  const strokeWidth = size * 0.08;
  const fillAngle = START_ANGLE + fillPct * (END_ANGLE - START_ANGLE);

  const isWarning = distance <= alertThreshold * 1.5;
  const arcColor = alert ? "#DC2626" : isWarning ? "#F59E0B" : "#1A2E4A";
  const badgeBgClass = alert ? "bg-critical-muted" : isWarning ? "bg-warning-muted" : "bg-safe-muted";
  const badgeTextClass = alert ? "text-critical" : isWarning ? "text-warning" : "text-safe";
  const statusLabel = alert ? "ALERTA" : isWarning ? "ATENÇÃO" : "NORMAL";

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] });
  const glowScale = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] });

  const bgArcPath = describeArc(cx, cy, r, START_ANGLE, END_ANGLE);
  const fillArcPath = fillPct > 0.01 ? describeArc(cx, cy, r, START_ANGLE, fillAngle) : null;

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      {alert && (
        <Animated.View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: "#DC2626",
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          }}
        />
      )}

      <Svg
        width={size}
        height={size}
        style={{ position: "absolute" }}
        viewBox={`0 0 ${size} ${size}`}
      >
        <Path
          d={bgArcPath}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {fillArcPath && (
          <Path
            d={fillArcPath}
            fill="none"
            stroke={arcColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}
      </Svg>

      <View className="items-center">
        <Text
          className="text-app-text"
          style={{ fontFamily: "Inter_700Bold", fontSize: 56, lineHeight: 64 }}
        >
          {distance}
        </Text>
        <Text
          className="text-app-muted text-lg"
          style={{ fontFamily: "Inter_500Medium", marginTop: -6 }}
        >
          cm
        </Text>
        <View className={cn("mt-2 px-4 py-1 rounded-full", badgeBgClass)}>
          <Text
            className={cn("text-xs", badgeTextClass)}
            style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }}
          >
            {statusLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

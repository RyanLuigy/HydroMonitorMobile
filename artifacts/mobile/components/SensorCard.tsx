import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { cn } from "@/lib/utils";
import type { Sensor } from "@/context/AppContext";

interface Props {
  sensor: Sensor;
  selected: boolean;
  onPress: () => void;
}

function getSensorStatus(sensor: Sensor) {
  if (!sensor.online)
    return {
      color: "#6B7A99",
      textClass: "text-app-muted",
      dotClass: "bg-app-muted",
      label: "Offline",
    };
  if (sensor.alert)
    return {
      color: "#DC2626",
      textClass: "text-critical",
      dotClass: "bg-critical",
      label: "Alerta",
    };
  if (sensor.distance <= sensor.alertThreshold * 1.5)
    return {
      color: "#F59E0B",
      textClass: "text-warning",
      dotClass: "bg-warning",
      label: "Atenção",
    };
  return {
    color: "#10B981",
    textClass: "text-safe",
    dotClass: "bg-safe",
    label: "Normal",
  };
}

export function SensorCard({ sensor, selected, onPress }: Props) {
  const status = getSensorStatus(sensor);
  const fillPct = Math.round(
    ((sensor.maxDepth - sensor.distance) / sensor.maxDepth) * 100
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className={cn(
        "bg-app-card rounded-2xl p-3.5 gap-3",
        selected ? "border-2 border-navy" : "border border-app-border"
      )}
      style={{ elevation: 1, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}
    >
      <View className="flex-row items-center gap-2.5">
        <View className={cn("w-2.5 h-2.5 rounded-full", status.dotClass)} />
        <View className="flex-1">
          <Text
            className="text-app-text text-sm"
            style={{ fontFamily: "Inter_600SemiBold" }}
          >
            {sensor.name}
          </Text>
          <Text
            className="text-app-muted text-xs mt-0.5"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            {sensor.location}
          </Text>
        </View>
        <View className="items-end">
          <Text
            className={cn("text-lg", status.textClass)}
            style={{ fontFamily: "Inter_700Bold" }}
          >
            {sensor.distance}cm
          </Text>
          <Text
            className={cn("text-xs mt-0.5", status.textClass)}
            style={{ fontFamily: "Inter_500Medium", letterSpacing: 0.5 }}
          >
            {status.label}
          </Text>
        </View>
      </View>

      <View className="h-1 bg-app-secondary rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${fillPct}%`, backgroundColor: status.color }}
        />
      </View>
    </TouchableOpacity>
  );
}

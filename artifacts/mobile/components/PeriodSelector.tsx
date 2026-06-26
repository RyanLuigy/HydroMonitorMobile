import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { cn } from "@/lib/utils";
import type { Period } from "@/context/AppContext";

const PERIODS: { label: string; value: Period }[] = [
  { label: "30m", value: "30m" },
];

interface Props {
  value: Period;
  onChange: (p: Period) => void;
}

export function PeriodSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row bg-app-secondary rounded-xl p-1">
      {PERIODS.map((p) => {
        const active = p.value === value;
        return (
          <TouchableOpacity
            key={p.value}
            className={cn(
              "flex-1 items-center py-2 rounded-lg",
              active && "bg-app-card shadow-sm"
            )}
            onPress={() => onChange(p.value)}
            activeOpacity={0.7}
          >
            <Text
              className={cn(
                "text-sm",
                active ? "text-navy" : "text-app-muted"
              )}
              style={{
                fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
              }}
            >
              {p.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

import React from "react";
import { View, Text } from "react-native";
import { cn } from "@/lib/utils";

interface Props {
  online: boolean;
}

export function StatusBadge({ online }: Props) {
  return (
    <View
      className={cn(
        "flex-row items-center rounded-full px-3 py-1.5 gap-1.5",
        online ? "bg-safe-muted" : "bg-warning-muted"
      )}
    >
      <View
        className={cn(
          "w-2 h-2 rounded-full",
          online ? "bg-safe" : "bg-warning"
        )}
      />
      <Text
        className={cn(
          "text-xs",
          online ? "text-safe" : "text-warning"
        )}
        style={{ fontFamily: "Inter_600SemiBold" }}
      >
        {online ? "Online" : "Offline"}
      </Text>
    </View>
  );
}

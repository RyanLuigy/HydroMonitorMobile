import React from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { cn } from "@/lib/utils";

interface Event {
  id: string;
  message: string;
  time: number;
  severity: string;
}

interface Props {
  events: Event[];
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return "agora";
  if (diff < 3600000) return `${Math.round(diff / 60000)}min atrás`;
  if (diff < 86400000) return `${Math.round(diff / 3600000)}h atrás`;
  return `${Math.round(diff / 86400000)}d atrás`;
}

function getEventStyle(severity: string) {
  switch (severity) {
    case "critical":
      return { color: "#DC2626", icon: "alert-triangle" as const };
    case "warning":
      return { color: "#F59E0B", icon: "alert-circle" as const };
    default:
      return { color: "#10B981", icon: "check-circle" as const };
  }
}

export function EventsLog({ events }: Props) {
  return (
    <View>
      {events.map((ev, idx) => {
        const { color, icon } = getEventStyle(ev.severity);
        const isLast = idx === events.length - 1;
        return (
          <View
            key={ev.id}
            className={cn(
              "flex-row items-start gap-3 py-3",
              !isLast && "border-b border-app-border"
            )}
          >
            <View className="w-8 h-8 items-center justify-center bg-app-secondary rounded-lg">
              <Feather name={icon} size={14} color={color} />
            </View>
            <View className="flex-1">
              <Text
                className="text-app-text text-sm leading-5"
                style={{ fontFamily: "Inter_400Regular" }}
              >
                {ev.message}
              </Text>
              <Text
                className="text-app-muted text-xs mt-0.5"
                style={{ fontFamily: "Inter_400Regular" }}
              >
                {timeAgo(ev.time)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

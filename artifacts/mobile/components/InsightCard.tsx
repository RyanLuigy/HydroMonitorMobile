import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { cn } from "@/lib/utils";

const INSIGHTS = [
  {
    title: "Tendência de Alagamento: Alta",
    body: "Com base nas últimas 6 horas, o nível de água está subindo 3cm/hora. Risco de alagamento estimado em aproximadamente 2 horas caso a precipitação continue.",
    confidence: 82,
    severity: "critical",
  },
  {
    title: "Padrão Detectado: Chuva Regional",
    body: "Leituras consistentes com precipitação acumulada na região. Tendência estável no momento. Monitoramento contínuo recomendado.",
    confidence: 71,
    severity: "warning",
  },
];

interface Props {
  alert: boolean;
}

export function InsightCard({ alert }: Props) {
  const [expanded, setExpanded] = useState(false);
  const insight = alert ? INSIGHTS[0] : INSIGHTS[1];
  const isCritical = insight.severity === "critical";

  return (
    <View
      className={cn(
        "bg-app-card rounded-2xl overflow-hidden",
        isCritical ? "border-l-4 border-l-critical" : "border-l-4 border-l-warning"
      )}
      style={{ elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}
    >
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.8}
        className="flex-row items-center p-4 gap-3"
      >
        <View
          className={cn(
            "w-10 h-10 rounded-xl items-center justify-center",
            isCritical ? "bg-critical-muted" : "bg-warning-muted"
          )}
        >
          <Feather
            name="cpu"
            size={18}
            color={isCritical ? "#DC2626" : "#F59E0B"}
          />
        </View>

        <View className="flex-1">
          <Text
            className="text-app-muted text-xs mb-0.5"
            style={{ fontFamily: "Inter_500Medium", letterSpacing: 0.5 }}
          >
            Análise do Assistente
          </Text>
          <Text
            className="text-app-text text-sm"
            style={{ fontFamily: "Inter_600SemiBold" }}
            numberOfLines={expanded ? 0 : 1}
          >
            {insight.title}
          </Text>
        </View>

        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color="#6B7A99"
        />
      </TouchableOpacity>

      {expanded && (
        <View className="px-4 pb-4">
          <Text
            className="text-app-muted text-sm leading-5"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            {insight.body}
          </Text>
          <View className="flex-row items-center gap-1.5 bg-app-secondary rounded-lg px-3 py-1.5 mt-3 self-start">
            <Feather name="bar-chart-2" size={12} color="#6B7A99" />
            <Text
              className="text-app-muted text-xs"
              style={{ fontFamily: "Inter_500Medium" }}
            >
              Confiança: {insight.confidence}%
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

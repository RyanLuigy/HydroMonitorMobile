import React from "react";
import { ScrollView, View, Text, ActivityIndicator, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { LevelGauge } from "@/components/LevelGauge";
import { TimeSeriesChart } from "@/components/TimeSeriesChart";
import { InsightCard } from "@/components/InsightCard";
import { StatusBadge } from "@/components/StatusBadge";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { selectedSensor, series, credsLoaded, hasCreds, isError, errorMessage } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const fmt = (v: number) => `${Math.round(v)}`;
  const stats = [
    { label: "Prof. Total", value: `${fmt(selectedSensor.maxDepth)}cm` },
    { label: "Água", value: `${fmt(Math.max(0, selectedSensor.maxDepth - selectedSensor.distance))}cm` },
    { label: "Limiar", value: `${fmt(selectedSensor.alertThreshold)}cm` },
  ];

  if (!credsLoaded) {
    return (
      <View className="flex-1 bg-app-bg items-center justify-center" style={{ paddingTop: topPad }}>
        <ActivityIndicator size="large" color="#1A2E4A" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-app-bg"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 100,
        gap: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Error banner */}
      {isError && (
        <View className="bg-critical-muted rounded-xl p-3">
          <Text
            className="text-critical text-xs"
            style={{ fontFamily: "Inter_500Medium" }}
          >
            {errorMessage || "Erro ao conectar com Arduino IoT Cloud"}
          </Text>
        </View>
      )}

      {/* No credentials hint */}
      {!hasCreds && credsLoaded && (
        <View className="bg-warning-muted rounded-xl p-3">
          <Text
            className="text-warning text-xs"
            style={{ fontFamily: "Inter_500Medium" }}
          >
            Credenciais não encontradas. Preencha DEFAULT_CLIENT_ID, DEFAULT_CLIENT_SECRET e DEFAULT_THING_ID em lib/credentials.ts
          </Text>
        </View>
      )}

      {/* Header */}
      <View className="flex-row justify-between items-start">
        <View className="flex-1 mr-3">
          <Text
            className="text-app-text text-xl"
            style={{ fontFamily: "Inter_700Bold" }}
          >
            {selectedSensor.name}
          </Text>
          <Text
            className="text-app-muted text-sm mt-0.5"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            {selectedSensor.location}
          </Text>
        </View>
        <StatusBadge online={selectedSensor.online} />
      </View>

      {/* Alert banner */}
      {selectedSensor.alert && (
        <View className="bg-critical-muted rounded-xl p-3.5 items-center">
          <Text
            className="text-critical text-sm"
            style={{ fontFamily: "Inter_600SemiBold" }}
          >
            Nível crítico detectado — Alerta ativo
          </Text>
        </View>
      )}

      {/* Gauge */}
      <View className="items-center my-1">
        <LevelGauge
          distance={selectedSensor.distance}
          maxDepth={selectedSensor.maxDepth}
          alertThreshold={selectedSensor.alertThreshold}
          alert={selectedSensor.alert}
          size={228}
        />
      </View>

      {/* Stats row */}
      <View className="flex-row gap-2.5">
        {stats.map((s) => (
          <View
            key={s.label}
            className="flex-1 items-center py-3 bg-app-card rounded-xl border border-app-border"
            style={{ elevation: 1, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }}
          >
            <Text
              className="text-app-text text-base"
              style={{ fontFamily: "Inter_700Bold" }}
            >
              {s.value}
            </Text>
            <Text
              className="text-app-muted text-xs mt-0.5"
              style={{ fontFamily: "Inter_400Regular" }}
            >
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Chart */}
      <View
        className="bg-app-card rounded-2xl overflow-hidden"
        style={{ elevation: 1, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}
      >
        <View className="flex-row justify-between items-end px-4 pt-3.5 pb-1">
          <View className="flex-row items-center gap-2">
            <Text
              className="text-app-text text-sm"
              style={{ fontFamily: "Inter_600SemiBold" }}
            >
              Distância ao Sensor (cm)
            </Text>
          </View>
          <Text
            className="text-app-muted text-xs"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            Mais alto = mais seguro
          </Text>
        </View>
        <View className="px-1 pb-2">
          <TimeSeriesChart
                data={series}
                alertThreshold={selectedSensor.alertThreshold}
                maxDepth={selectedSensor.maxDepth}
              />
        </View>
      </View>

      {/* AI Insight */}
      <InsightCard alert={selectedSensor.alert} />
    </ScrollView>
  );
}

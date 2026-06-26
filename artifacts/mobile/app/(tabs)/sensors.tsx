import React, { useCallback } from "react";
import { ScrollView, View, Text, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { SensorCard } from "@/components/SensorCard";

export default function SensorsScreen() {
  const insets = useSafeAreaInsets();
  const nav = useRouter();
  const { sensors, selectedSensorId, setSelectedSensorId, hasCreds, credsLoaded } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const alertSensors = sensors.filter((s) => s.alert);
  const normalSensors = sensors.filter((s) => !s.alert);

  const handleSelect = useCallback((id: string) => {
    setSelectedSensorId(id);
    nav.navigate("/(tabs)");
  }, [setSelectedSensorId, nav]);

  return (
    <ScrollView
      className="flex-1 bg-app-bg"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 100,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text
        className="text-app-text text-3xl mb-1"
        style={{ fontFamily: "Inter_700Bold" }}
      >
        Sensores
      </Text>
      <Text
        className="text-app-muted text-sm mb-6"
        style={{ fontFamily: "Inter_400Regular" }}
      >
        {sensors.length > 0
          ? `${sensors.length} sensor${sensors.length > 1 ? "es" : ""} monitorado${sensors.length > 1 ? "s" : ""}`
          : !credsLoaded
            ? "Carregando..."
            : !hasCreds
              ? "Configure as credenciais em lib/credentials.ts"
              : "Aguardando dados..."}
      </Text>

      {sensors.length === 0 ? (
        <View className="items-center py-16">
          <Text
            className="text-app-muted text-sm text-center"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            {!credsLoaded
              ? "Carregando..."
              : !hasCreds
                ? "Nenhuma credencial configurada.\nEdite lib/credentials.ts com seus dados do Arduino IoT Cloud."
                : "Aguardando primeira leitura do sensor..."}
          </Text>
        </View>
      ) : (
        <>
          {alertSensors.length > 0 && (
            <View className="mb-6">
              <Text
                className="text-critical text-xs mb-2.5 uppercase"
                style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.2 }}
              >
                Em alerta
              </Text>
              <View className="gap-2.5">
                {alertSensors.map((s) => (
                  <SensorCard
                    key={s.id}
                    sensor={s}
                    selected={s.id === selectedSensorId}
                    onPress={() => handleSelect(s.id)}
                  />
                ))}
              </View>
            </View>
          )}

          <View className="mb-6">
            <Text
              className="text-app-muted text-xs mb-2.5 uppercase"
              style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.2 }}
            >
              Todos os sensores
            </Text>
            <View className="gap-2.5">
              {normalSensors.map((s) => (
                <SensorCard
                  key={s.id}
                  sensor={s}
                  selected={s.id === selectedSensorId}
                  onPress={() => handleSelect(s.id)}
                />
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

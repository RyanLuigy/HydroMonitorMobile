import React from "react";
import { ScrollView, View, Text, Switch, TouchableOpacity, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { EventsLog } from "@/components/EventsLog";

// Reusable stepper row component
function StepperRow({
  icon,
  iconColor,
  iconBg,
  label,
  subtitle,
  value,
  unit,
  onDecrement,
  onIncrement,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  iconColor: string;
  iconBg: string;
  label: string;
  subtitle: string;
  value: number;
  unit: string;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  return (
    <View className="flex-row justify-between items-center">
      <View className="flex-row items-center gap-3 flex-1 mr-2">
        <View
          className="w-8 h-8 rounded-lg items-center justify-center"
          style={{ backgroundColor: iconBg }}
        >
          <Feather name={icon} size={16} color={iconColor} />
        </View>
        <View className="flex-1">
          <Text
            className="text-app-text text-base"
            style={{ fontFamily: "Inter_500Medium" }}
          >
            {label}
          </Text>
          <Text
            className="text-app-muted text-xs mt-0.5"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            {subtitle}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2.5">
        <TouchableOpacity
          onPress={onDecrement}
          className="w-8 h-8 bg-app-secondary rounded-lg items-center justify-center"
          activeOpacity={0.7}
        >
          <Feather name="minus" size={14} color="#1A2332" />
        </TouchableOpacity>
        <Text
          className="text-navy text-lg min-w-[48px] text-center"
          style={{ fontFamily: "Inter_700Bold" }}
        >
          {value}{unit}
        </Text>
        <TouchableOpacity
          onPress={onIncrement}
          className="w-8 h-8 bg-app-secondary rounded-lg items-center justify-center"
          activeOpacity={0.7}
        >
          <Feather name="plus" size={14} color="#1A2332" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    alertThreshold, setAlertThreshold,
    maxDepth, setMaxDepth,
    notificationsEnabled, setNotificationsEnabled,
    notificationPermission,
    events,
  } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const sectionClass = "bg-app-card rounded-2xl p-4";
  const sectionShadow = {
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  } as const;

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
      <Text
        className="text-app-text text-3xl mb-2"
        style={{ fontFamily: "Inter_700Bold" }}
      >
        Configurações
      </Text>

      {/* ── Sensor ──────────────────────────────────────── */}
      <View style={sectionShadow} className={sectionClass}>
        <Text
          className="text-app-muted text-xs mb-4 uppercase"
          style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }}
        >
          Sensor
        </Text>

        <StepperRow
          icon="maximize-2"
          iconColor="#3B82F6"
          iconBg="#EFF6FF"
          label="Profundidade Total"
          subtitle={`Sensor tem ${maxDepth}cm de profundidade`}
          value={maxDepth}
          unit="cm"
          onDecrement={() => setMaxDepth(Math.max(20, maxDepth - 1))}
          onIncrement={() => setMaxDepth(Math.min(500, maxDepth + 1))}
        />

        <View className="h-px bg-app-border my-4" />

        <StepperRow
          icon="alert-triangle"
          iconColor="#F59E0B"
          iconBg="#FFFBEB"
          label="Limiar de Alerta"
          subtitle={
            alertThreshold >= maxDepth
              ? "⚠️ Limiar maior que a profundidade"
              : `Alerta quando distância < ${alertThreshold}cm`
          }
          value={alertThreshold}
          unit="cm"
          onDecrement={() => setAlertThreshold(Math.max(5, alertThreshold - 5))}
          onIncrement={() => setAlertThreshold(Math.min(maxDepth - 5, alertThreshold + 5))}
        />
      </View>

      {/* ── Notificações ────────────────────────────────── */}
      <View style={sectionShadow} className={sectionClass}>
        <Text
          className="text-app-muted text-xs mb-4 uppercase"
          style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }}
        >
          Notificações &amp; Vibração
        </Text>

        {/* Enable toggle */}
        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center gap-3 flex-1 mr-2">
            <View className="w-8 h-8 bg-critical-muted rounded-lg items-center justify-center">
              <Feather name="bell" size={16} color="#EF4444" />
            </View>
            <View className="flex-1">
              <Text
                className="text-app-text text-base"
                style={{ fontFamily: "Inter_500Medium" }}
              >
                Alertas ativos
              </Text>
              <Text
                className="text-app-muted text-xs mt-0.5"
                style={{ fontFamily: "Inter_400Regular" }}
              >
                {notificationsEnabled
                  ? notificationPermission
                    ? "Notificações e vibração habilitadas"
                    : "Vibração habilitada · permissão de notificação negada"
                  : "Toque para habilitar notificações e vibração"}
              </Text>
            </View>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: "#E2E8F0", true: "#EF4444" }}
            thumbColor="#ffffff"
          />
        </View>

        {/* Info block shown when enabled but no permission */}
        {notificationsEnabled && !notificationPermission && Platform.OS !== "web" && (
          <View className="mt-3 bg-warning-muted rounded-xl p-3 flex-row items-start gap-2">
            <Feather name="info" size={14} color="#F59E0B" style={{ marginTop: 1 }} />
            <Text
              className="text-warning text-xs flex-1"
              style={{ fontFamily: "Inter_400Regular" }}
            >
               Permissão de notificação negada pelo sistema. Vibração ainda funcionará ao alertar. Para ativar notificações, acesse Configurações &gt; Apps &gt; HydroMonitor &gt; Notificações.
            </Text>
          </View>
        )}
      </View>
      {/* ── Log de Eventos ──────────────────────────────── */}
      <View style={sectionShadow} className={sectionClass}>
        <Text
          className="text-app-muted text-xs mb-3 uppercase"
          style={{ fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 }}
        >
          Log de Eventos
        </Text>
        <EventsLog events={events} />
      </View>

      <Text
        className="text-app-muted text-xs text-center mt-1"
        style={{ fontFamily: "Inter_400Regular" }}
      >
        HydroMonitor v1.0.0
      </Text>
    </ScrollView>
  );
}

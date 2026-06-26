import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from "react";
import { Animated, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ToastType = "critical" | "normal";

interface ToastItem {
  id: number;
  title: string;
  body: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (title: string, body: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const DURATION = 4000;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const slideAnim = useRef(new Animated.Value(-120)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idRef = useRef(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showToast = useCallback(
    (title: string, body: string, type: ToastType = "normal") => {
      const id = ++idRef.current;
      setToast({ id, title, body, type });

      slideAnim.setValue(-120);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 16,
        stiffness: 200,
      }).start();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -120,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          setToast((prev) => (prev?.id === id ? null : prev));
        });
      }, DURATION);
    },
    [slideAnim],
  );

  const isCritical = toast?.type === "critical";
  const accentColor = isCritical ? "#DC2626" : "#10B981";
  const iconName = isCritical ? "alert-triangle" : "check-circle";

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Animated.View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            top: insets.top + 8,
            zIndex: 9999,
            elevation: 4,
            transform: [{ translateY: slideAnim }],
            backgroundColor: "#fff",
            borderRadius: 14,
            borderLeftWidth: 4,
            borderLeftColor: accentColor,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
          }}
        >
          <View
            className="flex-row items-center px-4"
            style={{ gap: 12, minHeight: 64 }}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: isCritical ? "#FEE2E2" : "#D1FAE5",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name={iconName} size={16} color={accentColor} />
            </View>
            <View className="flex-1 justify-center" style={{ gap: 1 }}>
              <Text
                className="text-app-text"
                style={{ fontSize: 14, fontFamily: "Inter_600SemiBold" }}
                numberOfLines={1}
              >
                {toast.title}
              </Text>
              <Text
                className="text-app-muted"
                style={{ fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 }}
                numberOfLines={1}
              >
                {toast.body}
              </Text>
            </View>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

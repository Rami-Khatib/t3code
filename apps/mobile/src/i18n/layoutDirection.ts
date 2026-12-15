import { useLocale } from "gt-react-native";

export function useAppLayoutDirection(): "ltr" | "rtl" {
  return useLocale() === "ar" ? "rtl" : "ltr";
}

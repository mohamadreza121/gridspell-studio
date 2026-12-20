import { useMediaQuery } from "@/hooks/useMediaQuery";

// Keep touch scrolling native, including on tablets and landscape phones.
export function useInsightMotion() {
  return useMediaQuery(
    "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
}

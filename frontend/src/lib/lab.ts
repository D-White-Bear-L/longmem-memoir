/** DesignLab 实验参数：仅当前页面有效，不持久化。 */

export type GlowPosition = "top" | "top-right" | "center";
export type GlassTint = "neutral" | "brand" | "cool" | "warm";

export interface LabParams {
  particleEnabled: boolean;
  particleCount: number;
  particleSpeed: number;
  particleSize: number;
  particleOpacity: number;

  glowEnabled: boolean;
  glowIntensity: number;
  glowBlur: number;
  glowPosition: GlowPosition;

  glassOpacity: number;
  glassBlur: number;
  glassBorderOpacity: number;
  glassShadow: number;
  glassTint: GlassTint;

  motionEnabled: boolean;
  reducedMotionPreview: boolean;
}

export const DEFAULT_LAB_PARAMS: LabParams = {
  particleEnabled: true,
  particleCount: 36,
  particleSpeed: 0.35,
  particleSize: 1.6,
  particleOpacity: 0.5,

  glowEnabled: true,
  glowIntensity: 34,
  glowBlur: 64,
  glowPosition: "top",

  glassOpacity: 0.62,
  glassBlur: 16,
  glassBorderOpacity: 0.8,
  glassShadow: 46,
  glassTint: "neutral",

  motionEnabled: true,
  reducedMotionPreview: false,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

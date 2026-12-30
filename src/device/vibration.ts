export const VIBRATION = {
  blazeStarts: 300,
  autoStop: [150, 10, 150],
};

export const isVibrationSupported = () => 'vibrate' in navigator;

export function vibrate(pattern: number | number[]) {
  if (isVibrationSupported()) navigator.vibrate(pattern);
}

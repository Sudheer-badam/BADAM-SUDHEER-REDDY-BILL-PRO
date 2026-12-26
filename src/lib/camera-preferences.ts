const PREFERRED_CAMERA_KEY = 'billpro_preferred_camera_label';

const EXTERNAL_OR_MOBILE_REGEX =
  /iriun|droidcam|camo|epoccam|usb|phone|mobile|windows virtual|link|back|rear|environment/i;

export interface CameraOption {
  id: string;
  label: string;
}

/**
 * Picks the best camera device ID, preferring the user's saved camera choice,
 * then any USB/Mobile webcam, then falling back to the first available device.
 */
export function pickPreferredCamera(devices: CameraOption[]): string {
  if (!devices.length) return '';

  try {
    const saved = window.localStorage.getItem(PREFERRED_CAMERA_KEY);
    if (saved) {
      const exactMatch = devices.find((d) => d.label === saved || d.id === saved);
      if (exactMatch) return exactMatch.id;
    }
  } catch {
    // ignore storage access errors
  }

  const external = devices.find((d) => EXTERNAL_OR_MOBILE_REGEX.test(d.label));
  if (external) return external.id;

  return devices[0].id;
}

/**
 * Persists the selected camera label (or device ID) so future scans default to it.
 */
export function savePreferredCamera(devices: CameraOption[], deviceId: string): void {
  try {
    const found = devices.find((d) => d.id === deviceId);
    const valueToSave = found?.label?.trim() || deviceId;
    if (valueToSave) {
      window.localStorage.setItem(PREFERRED_CAMERA_KEY, valueToSave);
    }
  } catch {
    // ignore storage access errors
  }
}

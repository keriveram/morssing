import { Preferences } from '@capacitor/preferences';

/**
 * Key–value persistence. Capacitor Preferences uses SharedPreferences on Android and
 * localStorage on the web, so the same code covers both. Values are JSON.
 */
const PREFIX = 'morssing.';

export async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const { value } = await Preferences.get({ key: PREFIX + key });
    return value === null ? fallback : (JSON.parse(value) as T);
  } catch {
    return fallback;
  }
}

export async function save<T>(key: string, value: T): Promise<void> {
  try {
    await Preferences.set({ key: PREFIX + key, value: JSON.stringify(value) });
  } catch {
    /* storage full or unavailable: the app keeps working in memory */
  }
}

export async function remove(key: string): Promise<void> {
  await Preferences.remove({ key: PREFIX + key });
}

/**
 * The persisted script settings.
 *
 * Stored as plain JSON in GM storage under the keys the earlier `DataStore`-based version used, so
 * existing settings carry over (including the compressed form it used to write).
 *
 * Loading never writes defaults over what's stored. If the stored settings can't be read, this page
 * runs on the defaults in memory and {@linkcode initConfig} returns why, so the user can be told
 * and the saved settings stay intact for the next page load. Only {@linkcode config.setData} (the
 * settings panel's Save) and a successful format migration write to storage.
 */

import { decompress } from "@sv443-network/userutils";
import { compressionFormat } from "./constants";
import { AUTO_LANG } from "./i18n";
import { error, log, warn } from "./log";
import { defaultProvider } from "./providers";
import type { ScriptConfig } from "./types";

/** Factory so the defaults object isn't shared by reference. */
export const getDefaultConfig = (): ScriptConfig => ({
  language: AUTO_LANG,
  provider: defaultProvider.id,
  // Empty = follow the interface language; the locale's default prompt is resolved at use time.
  promptTemplate: "",
  includeTimestamps: true,
  autoSubmit: true,
  preferredLangs: "",
  thumbButtonPosition: "top-left",
  signedInCapture: true,
});

/** Increment this when the stored format changes, and add a step to {@linkcode migrations}. */
const formatVersion = 3;

/**
 * Functions that migrate data from older format versions to newer ones. Each step is typed as
 * `ScriptConfig` minus the fields added at or after it, so adding a field later means adding it to
 * the `Omit`s of the earlier steps too (tsc flags any that are missed).
 */
const migrations = {
  // v1 -> v2: added `thumbButtonPosition` (top-left was the only placement before)
  2: (oldData: Omit<ScriptConfig, "thumbButtonPosition" | "signedInCapture">): Omit<ScriptConfig, "signedInCapture"> =>
    ({ ...oldData, thumbButtonPosition: "top-left" }),
  // v2 -> v3: added `signedInCapture` (on, matching 0.11.0+ behaviour)
  3: (oldData: Omit<ScriptConfig, "signedInCapture">): ScriptConfig =>
    ({ ...oldData, signedInCapture: true }),
};

// Storage keys, kept from the `DataStore` (id "script-config") the settings used to live in.
const dataKey = "_uucfg-script-config";
const versionKey = "_uucfgver-script-config";
/** Whether `dataKey` holds compressed data. Older versions always compressed; this one never does. */
const encodedKey = "_uucfgenc-script-config";

/** How often, and how far apart, to re-read storage that looks half-written or not ready yet. */
const readAttempts = 5;
const readRetryDelayMs = 300;

let cached: ScriptConfig = getDefaultConfig();

export const config = {
  /** A copy of the settings as last loaded or saved. */
  getData(): ScriptConfig {
    return { ...cached };
  },

  /** Saves the settings and makes them current. */
  async setData(data: ScriptConfig): Promise<void> {
    cached = { ...data };
    await GM.setValue(dataKey, JSON.stringify(data));
    await GM.setValue(versionKey, formatVersion);
    await GM.setValue(encodedKey, false);
  },

  /**
   * Re-reads the settings from storage, picking up changes saved from another tab. Keeps the current
   * settings if storage can't be read. Returns whether anything changed.
   */
  async reload(): Promise<boolean> {
    const before = JSON.stringify(cached);
    const loaded = await readStored();
    if(loaded.ok)
      cached = loaded.data;
    return JSON.stringify(cached) !== before;
  },
};

/**
 * Loads the settings once at start-up.
 *
 * @returns Why the stored settings couldn't be used (this page then runs on the defaults), or
 *   `null` if they loaded fine. The caller tells the user once the page is ready for a dialog.
 */
export async function initConfig(): Promise<string | null> {
  const loaded = await readStored();
  if(loaded.ok) {
    cached = loaded.data;
    return null;
  }
  cached = getDefaultConfig();
  error(`Couldn't load the saved settings, using the defaults on this page: ${loaded.problem}`);
  return loaded.problem;
}

type ReadResult = { ok: true; data: ScriptConfig } | { ok: false; problem: string };

/**
 * Reads, decodes and migrates the stored settings. A first run (nothing stored) yields the defaults.
 * Storage that looks half-written or not ready (a format version but no data) is re-read a few
 * times before giving up, since the script manager may still be loading it at browser start-up.
 */
async function readStored(): Promise<ReadResult> {
  let raw: unknown;
  let storedVersion: unknown;
  let lastError = "";

  for(let attempt = 1; attempt <= readAttempts; attempt++) {
    try {
      raw = await GM.getValue(dataKey);
      storedVersion = await GM.getValue(versionKey);
      if(typeof raw === "string")
        break;
      if(storedVersion === undefined)
        return { ok: true, data: getDefaultConfig() }; // first run: nothing saved yet
      lastError = `stored data is ${typeof raw} (format version ${String(storedVersion)})`;
    }
    catch(err) {
      lastError = `storage read failed: ${String(err)}`;
    }
    if(attempt < readAttempts) {
      warn(`Settings not readable yet (${lastError}), retrying (${attempt}/${readAttempts - 1})...`);
      await new Promise(r => setTimeout(r, readRetryDelayMs));
    }
  }
  if(typeof raw !== "string")
    return { ok: false, problem: lastError };

  let parsed: unknown;
  try {
    parsed = await decode(raw);
  }
  catch(err) {
    return { ok: false, problem: `stored data (${raw.length} chars) couldn't be decoded: ${String(err)}` };
  }
  if(!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    return { ok: false, problem: `stored data isn't a settings object (${typeof parsed})` };

  const version = Number(storedVersion);
  if(Number.isFinite(version) && version > formatVersion)
    return { ok: false, problem: `stored format version ${version} is newer than this script's ${formatVersion}` };

  let data = parsed as Record<string, unknown>;
  const fromVersion = Number.isFinite(version) ? version : formatVersion;
  if(fromVersion < formatVersion) {
    try {
      for(let v = fromVersion + 1; v <= formatVersion; v++)
        data = ((migrations as Record<number, (d: never) => unknown>)[v]?.(data as never) ?? data) as Record<string, unknown>;
    }
    catch(err) {
      return { ok: false, problem: `migrating from format version ${fromVersion} failed: ${String(err)}` };
    }
  }

  // Fill in anything missing (e.g. a field a hand-edited value dropped) from the defaults.
  const result = { ...getDefaultConfig(), ...data } as ScriptConfig;

  // Rewrite in the current plain format after a migration, or to retire the old compressed form.
  if(fromVersion < formatVersion || !isPlainJson(raw)) {
    try {
      await config.setData(result);
      log(`Settings converted to format version ${formatVersion}.`);
    }
    catch(err) {
      warn("Couldn't rewrite the settings in the current format:", err);
    }
  }
  return { ok: true, data: result };
}

/**
 * Parses stored settings: plain JSON, or the base64 + deflate-raw form versions up to 0.14.1 wrote.
 * Tells them apart by content rather than by the stored "encoded" flag, which those versions set
 * even when they had stored plain JSON.
 */
async function decode(raw: string): Promise<unknown> {
  if(isPlainJson(raw))
    return JSON.parse(raw);
  return JSON.parse(await decompress(raw, compressionFormat, "string") as string);
}

/** Plain settings JSON is an object; the old compressed form is base64, which never starts with `{`. */
function isPlainJson(raw: string): boolean {
  return raw.trimStart().startsWith("{");
}

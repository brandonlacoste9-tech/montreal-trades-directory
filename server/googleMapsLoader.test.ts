import { describe, expect, it } from "vitest";
import { createGoogleMapsLoader } from "../client/src/lib/googleMapsLoader";

type MockScript = {
  src?: string;
  async?: boolean;
  defer?: boolean;
  crossOrigin?: string | null;
  dataset: Record<string, string | undefined>;
  listeners: Record<"load" | "error", Array<() => void>>;
  addEventListener: (event: "load" | "error", callback: () => void) => void;
  dispatch: (event: "load" | "error") => void;
};

function createMockScript(): MockScript {
  return {
    dataset: {},
    listeners: { load: [], error: [] },
    addEventListener(event, callback) {
      this.listeners[event].push(callback);
    },
    dispatch(event) {
      for (const callback of this.listeners[event]) {
        callback();
      }
    },
  };
}

describe("createGoogleMapsLoader", () => {
  it("injects the Google Maps script only once across repeated calls before load completes", async () => {
    let googleState: { maps?: unknown } | undefined;
    let existingScript: MockScript | null = null;
    const appendedScripts: MockScript[] = [];

    const loader = createGoogleMapsLoader({
      getGoogle: () => googleState,
      queryExistingScript: () => existingScript,
      createScript: () => createMockScript(),
      appendScript: (script) => {
        const mockScript = script as MockScript;
        appendedScripts.push(mockScript);
        existingScript = mockScript;
      },
      scriptSrc: "https://example.com/maps.js",
    });

    const firstLoad = loader();
    const secondLoad = loader();

    expect(appendedScripts).toHaveLength(1);
    expect(firstLoad).toBe(secondLoad);
    expect(appendedScripts[0]?.dataset.googleMapsLoader).toBe("quebec-trades");

    googleState = { maps: {} };
    appendedScripts[0]?.dispatch("load");

    await expect(firstLoad).resolves.toBeUndefined();
  });

  it("resolves immediately when Google Maps is already available on the page", async () => {
    let appendCount = 0;

    const loader = createGoogleMapsLoader({
      getGoogle: () => ({ maps: {} }),
      queryExistingScript: () => null,
      createScript: () => createMockScript(),
      appendScript: () => {
        appendCount += 1;
      },
      scriptSrc: "https://example.com/maps.js",
    });

    await expect(loader()).resolves.toBeUndefined();
    expect(appendCount).toBe(0);
  });
});

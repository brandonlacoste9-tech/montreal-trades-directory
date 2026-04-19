export const MAP_SCRIPT_SELECTOR = 'script[data-google-maps-loader="quebec-trades"]';

type ScriptEventName = "load" | "error";

type ScriptLike = {
  src?: string;
  async?: boolean;
  defer?: boolean;
  crossOrigin?: string | null;
  dataset: Record<string, string | undefined>;
  addEventListener: (event: ScriptEventName, callback: () => void, options?: { once?: boolean }) => void;
};

type GoogleLike = {
  maps?: unknown;
};

type LoaderDependencies = {
  getGoogle: () => GoogleLike | undefined;
  getGlobalObject?: () => Record<string, unknown>;
  queryExistingScript: (selector: string) => ScriptLike | null;
  createScript: () => ScriptLike;
  appendScript: (script: ScriptLike) => void;
  scriptSrc: string;
  callbackName?: string;
};

export function createGoogleMapsLoader({
  getGoogle,
  getGlobalObject = () => globalThis as unknown as Record<string, unknown>,
  queryExistingScript,
  createScript,
  appendScript,
  scriptSrc,
  callbackName,
}: LoaderDependencies) {
  let pendingPromise: Promise<void> | null = null;

  return function loadGoogleMapsScript(): Promise<void> {
    if (getGoogle()?.maps) {
      return Promise.resolve();
    }

    if (pendingPromise) {
      return pendingPromise;
    }

    pendingPromise = new Promise((resolve, reject) => {
      const existingScript = queryExistingScript(MAP_SCRIPT_SELECTOR);
      const globalObject = getGlobalObject();

      const cleanupCallback = () => {
        if (callbackName) {
          delete globalObject[callbackName];
        }
      };

      const handleLoad = () => {
        cleanupCallback();
        resolve();
      };

      const handleError = () => {
        cleanupCallback();
        pendingPromise = null;
        reject(new Error("Failed to load Google Maps script"));
      };

      if (callbackName) {
        globalObject[callbackName] = handleLoad;
      }

      if (existingScript) {
        if (getGoogle()?.maps) {
          cleanupCallback();
          resolve();
          return;
        }

        if (!callbackName) {
          existingScript.addEventListener("load", handleLoad, { once: true });
        }
        existingScript.addEventListener("error", handleError, { once: true });
        return;
      }

      const script = createScript();
      script.src = scriptSrc;
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      script.dataset.googleMapsLoader = "quebec-trades";
      if (!callbackName) {
        script.addEventListener("load", handleLoad, { once: true });
      }
      script.addEventListener("error", handleError, { once: true });
      appendScript(script);
    });

    return pendingPromise;
  };
}

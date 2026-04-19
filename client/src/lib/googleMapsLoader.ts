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
  queryExistingScript: (selector: string) => ScriptLike | null;
  createScript: () => ScriptLike;
  appendScript: (script: ScriptLike) => void;
  scriptSrc: string;
};

export function createGoogleMapsLoader({
  getGoogle,
  queryExistingScript,
  createScript,
  appendScript,
  scriptSrc,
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

      const handleLoad = () => resolve();
      const handleError = () => {
        pendingPromise = null;
        reject(new Error("Failed to load Google Maps script"));
      };

      if (existingScript) {
        existingScript.addEventListener("load", handleLoad, { once: true });
        existingScript.addEventListener("error", handleError, { once: true });
        return;
      }

      const script = createScript();
      script.src = scriptSrc;
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      script.dataset.googleMapsLoader = "quebec-trades";
      script.addEventListener("load", handleLoad, { once: true });
      script.addEventListener("error", handleError, { once: true });
      appendScript(script);
    });

    return pendingPromise;
  };
}

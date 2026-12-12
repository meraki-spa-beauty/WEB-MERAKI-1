/// <reference types="vite/client" />
/// <reference types="google.maps" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

interface ImportMetaEnv {
  readonly VITE_LEADS_SHEETS_URL?: string;
  readonly VITE_WORKSHOP_SHEETS_URL?: string;
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

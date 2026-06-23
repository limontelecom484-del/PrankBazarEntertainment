/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_MODE?: 'user' | 'admin';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

import { defineConfig, type UserConfig, loadEnv, type ConfigEnv } from "vite";

export default ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, "");

  return defineConfig({
    base: env.VITE_BASE_URL,
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: "serve",
    },
  } as UserConfig);
};

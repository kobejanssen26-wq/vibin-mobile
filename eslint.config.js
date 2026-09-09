// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", ".expo/*"],
  },
  {
    rules: {
      // RN <Text> is not HTML — a literal apostrophe renders correctly.
      "react/no-unescaped-entities": "off",
      "import/no-unresolved": "off", // "@/*" is resolved by tsconfig, not eslint
    },
  },
]);

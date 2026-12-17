/**
 * Fast development server launcher for Create React App.
 * Skips redundant ESLint & full dev source-map generation unless overridden.
 */
if (process.env.DISABLE_ESLINT_PLUGIN === undefined) {
  process.env.DISABLE_ESLINT_PLUGIN = "true";
}
if (process.env.GENERATE_SOURCEMAP === undefined) {
  process.env.GENERATE_SOURCEMAP = "false";
}
if (process.env.TSC_COMPILE_ON_ERROR === undefined) {
  process.env.TSC_COMPILE_ON_ERROR = "true";
}

require("react-scripts/scripts/start");

/**
 * @fileoverview Metro config with SVG transformer support.
 */

import { fileURLToPath } from "node:url";
import { getDefaultConfig } from "expo/metro-config";

const config = getDefaultConfig(import.meta.dirname);
const resolved = import.meta.resolve("react-native-svg-transformer/expo");

(config.transformer as Record<string, unknown>).babelTransformerPath = resolved.startsWith("file://")
  ? fileURLToPath(resolved)
  : resolved;
config.resolver!.assetExts = config.resolver!.assetExts!.filter((ext) => ext !== "svg");
config.resolver!.sourceExts = [...config.resolver!.sourceExts!, "svg"];

export default config;

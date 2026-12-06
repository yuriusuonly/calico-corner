/**
 * @fileoverview Type declarations for bundled static assets.
 */

declare module "*.png" {
  const source: number;
  export default source;
}

declare module "*.svg" {
  import type React from "react";
  import type { SvgProps } from "react-native-svg";

  const content: React.FC<SvgProps>;
  export default content;
}

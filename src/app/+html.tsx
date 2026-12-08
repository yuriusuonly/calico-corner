/**
 * @fileoverview Root HTML document for Expo Router web output.
 * Runs only in Node.js during static rendering, so no browser APIs here.
 */

import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";

/**
 * Render the document that wraps every web route.
 *
 * @param props - Rendered route children.
 * @returns The root HTML document.
 */
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="description" content={process.env.EXPO_PUBLIC_DESCRIPTION} />
        <base href={process.env.EXPO_PUBLIC_URL_BASE} />

        {/* Keep ScrollView behavior close to native on web. */}
        <ScrollViewStyleReset />

        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

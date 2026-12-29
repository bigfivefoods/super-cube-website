import type { ReactNode } from "react";

/**
 * Renders a static, server-only piece of a page (no client components, no event handlers)
 * to the same HTML string React would produce. Sent inside the HTML as usual, the RSC payload
 * then carries one string instead of the whole element tree (every tag, class and style
 * repeated as JSON), which makes long repeated sections such as the 17 SDG cards lighter.
 */
export async function staticMarkup(node: ReactNode): Promise<string> {
  const { renderToReadableStream } = await import("react-dom/server.edge");
  const stream = await renderToReadableStream(node);
  await stream.allReady;
  return new Response(stream).text();
}

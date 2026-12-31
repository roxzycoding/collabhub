import type { Instrumentation } from "next";

// Error log: shows up in Cloudflare under Workers > collabhub > Logs.
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  console.error(
    JSON.stringify({
      message: error instanceof Error ? error.message : String(error),
      // Without the query and invite secrets, which must not end up in logs.
      path: request.path.split("?")[0].replace(/^\/invite\/.+/, "/invite/…"),
      route: context.routePath,
    })
  );
};

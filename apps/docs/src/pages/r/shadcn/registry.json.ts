import type { APIRoute } from "astro";
import { shadcnItems, shadcnJson } from "../../../data/shadcn-registry";

// فهرست «کاشی برای shadcn/ui»؛ با "registries": { "@kashi": "https://kashi.sepantapouya.com/r/shadcn/{name}.json" } در components.json
export const GET: APIRoute = ({ site, url }) => {
  const origin = import.meta.env.DEV ? url.origin : (process.env.KASHI_REGISTRY_ORIGIN ?? site!.origin);
  const body = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "kashi-shadcn",
    homepage: "https://kashi.sepantapouya.com/docs/shadcn/",
    items: shadcnItems(origin).map((it) => {
      const { files, ...rest } = shadcnJson(it);
      return { ...rest, files: files.map(({ content: _c, ...f }) => f) };
    }),
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};

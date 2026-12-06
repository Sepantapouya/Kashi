import type { APIRoute, GetStaticPaths } from "astro";
import { shadcnItems, shadcnJson } from "../../../data/shadcn-registry";

// کاشی برای shadcn/ui: npx shadcn@latest add https://kashi.sepantapouya.com/r/shadcn/<name>.json
export const getStaticPaths: GetStaticPaths = () => shadcnItems("").map((it) => ({ params: { name: it.name } }));

export const GET: APIRoute = ({ params, site, url }) => {
  const origin = import.meta.env.DEV ? url.origin : (process.env.KASHI_REGISTRY_ORIGIN ?? site!.origin);
  const item = shadcnItems(origin).find((it) => it.name === params.name)!;
  return new Response(JSON.stringify(shadcnJson(item), null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};

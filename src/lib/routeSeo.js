import { matchRoutes } from "react-router-dom";

/**
 * The title, description and robots tag for an address, from the route it
 * matches. Pages that know more (a product, a profile) set their own on top.
 */

const SITE = "FarmBridge Ghana";
const DEFAULT_DESCRIPTION =
  "FarmBridge connects farmers, buyers, and agents to trade agricultural products across Ghana.";

/** The SeoMeta props for an address, given the app's route table. */
export const seoForPath = (pathname, routes) => {
  const route = matchRoutes(routes, pathname)?.at(-1)?.route;
  return {
    title: route?.title ? `${route.title} | ${SITE}` : SITE,
    description: route?.description || DEFAULT_DESCRIPTION,
    canonicalPath: pathname || "/",
    robots: route?.indexed ? "index,follow" : "noindex,nofollow",
  };
};

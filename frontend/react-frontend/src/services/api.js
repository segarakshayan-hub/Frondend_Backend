const STRAPI_URL = (
  import.meta.env.VITE_STRAPI_URL || "http://localhost:1337"
).replace(/\/$/, "");

export function getStrapiMediaUrl(url) {
  if (!url) return "";
  return /^(https?:)?\/\//.test(url) ? url : `${STRAPI_URL}${url}`;
}

// Turns a Strapi "Blocks" (rich text) field into plain text
function blocksToText(blocks) {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((block) =>
      Array.isArray(block.children)
        ? block.children.map((child) => child.text || "").join("")
        : ""
    )
    .join(" ")
    .trim();
}

// Unwraps a Strapi v4 (`attributes` / `data`) or v5 (flat) entity
function unwrapEntity(item) {
  if (!item) return null;
  return item.attributes ? { id: item.id, ...item.attributes } : item;
}

function unwrapRelation(rel) {
  if (!rel) return null;
  return unwrapEntity(rel.data ?? rel);
}

function normalizeEntry(item, fallbackType) {
  const entry = unwrapEntity(item);
  const coverRaw = unwrapRelation(entry.cover || entry.image);
  const categoryRaw = unwrapRelation(entry.category);

  const description =
    typeof entry.description === "string"
      ? entry.description
      : blocksToText(entry.description);

  const rawPrice = entry.price;
  const price =
    rawPrice !== undefined && rawPrice !== null && rawPrice !== ""
      ? Number(rawPrice)
      : null;

  return {
    id: entry.id,
    documentId: entry.documentId,
    kind: fallbackType,
    title: entry.title || "Untitled",
    description,
    price: Number.isFinite(price) ? price : null,
    cover: coverRaw
      ? { url: coverRaw.url, alternativeText: coverRaw.alternativeText }
      : null,
    category: categoryRaw ? { name: categoryRaw.name } : null,
  };
}

async function fetchStrapi(path, params = {}, signal) {
  const query = new URLSearchParams(params).toString();
  const url = `${STRAPI_URL}/api/${path}${query ? `?${query}` : ""}`;

  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      `Cannot reach Strapi at ${STRAPI_URL}. Make sure it is running and CORS allows this site.`,
      { cause: error }
    );
  }

  if (!response.ok) {
    let detail = "";
    try {
      detail = (await response.json())?.error?.message || "";
    } catch {
      /* response was not JSON */
    }
    const hint =
      response.status === 403
        ? ' Enable "find" for the Public role (Settings > Users & Permissions > Roles > Public).'
        : response.status === 404
        ? " Check the plural API ID of the collection."
        : "";
    const err = new Error(`Request failed (${response.status}). ${detail}${hint}`.trim());
    err.status = response.status;
    throw err;
  }

  const result = await response.json();
  return result.data ?? null;
}

export async function getArticles(signal) {
  const data = await fetchStrapi(
    "articles",
    { populate: "*", sort: "createdAt:desc", "pagination[pageSize]": "100" },
    signal
  );
  return Array.isArray(data) ? data.map((item) => normalizeEntry(item, "article")) : [];
}

export async function getCourses(signal) {
  const data = await fetchStrapi(
    "courses",
    { populate: "*", sort: "createdAt:desc", "pagination[pageSize]": "100" },
    signal
  );
  return Array.isArray(data) ? data.map((item) => normalizeEntry(item, "course")) : [];
}

export async function getHowItWorks(signal) {
  try {
    const data = await fetchStrapi("set-your-plan", {}, signal);
    return unwrapEntity(data);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    // Optional single type: fall back to static steps if unpublished (404) or restricted (403)
    if (error.status === 403 || error.status === 404) return null;
    throw error;
  }
}
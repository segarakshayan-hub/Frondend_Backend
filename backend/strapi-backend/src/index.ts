import type { Core } from '@strapi/strapi';

// Content types the React frontend reads without logging in.
const PUBLIC_READ_APIS = ['article', 'category', 'author', 'course', 'about', 'global', 'set-your-plan'];

async function enablePublicRead(strapi: Core.Strapi) {
  const publicRole = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) return;

  const existing = await strapi.db
    .query('plugin::users-permissions.permission')
    .findMany({ where: { role: publicRole.id } });
  const existingActions = new Set(existing.map((p: { action: string }) => p.action));

  for (const api of PUBLIC_READ_APIS) {
    for (const op of ['find', 'findOne']) {
      const action = `api::${api}.${api}.${op}`;
      if (!existingActions.has(action)) {
        await strapi.db
          .query('plugin::users-permissions.permission')
          .create({ data: { action, role: publicRole.id } });
      }
    }
  }
}

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await enablePublicRead(strapi);
  },
};

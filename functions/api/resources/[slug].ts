import { publicResourceStatusCondition, toResource, type ResourceRow } from "../../_shared/resources"
import { getAdminUser } from "../../_shared/admin"
import type { AuthEnv } from "../../_shared/auth"

export const onRequestGet: PagesFunction<AuthEnv> = async ({ request, env, params, waitUntil }) => {
  const slug = params.slug
  if (typeof slug !== "string" || !slug) return Response.json({ error: "Resource not found." }, { status: 404 })

  const publicRow = await env.DB.prepare(`
    SELECT resources.*, submitter.name AS account_submitter_name, submitter.image AS account_submitter_image, submitter.username AS account_submitter_username
    FROM resources
    LEFT JOIN "user" AS submitter ON resources.submitted_by_user_id = submitter.id
    WHERE ${publicResourceStatusCondition} AND resources.slug = ?
    LIMIT 1
  `).bind(slug).first<ResourceRow>()
  let row = publicRow
  if (!row) {
    const admin = await getAdminUser(request, env, waitUntil)
    if (!admin) return Response.json({ error: "Resource not found." }, { status: 404 })
    row = await env.DB.prepare(`
      SELECT resources.*, submitter.name AS account_submitter_name, submitter.image AS account_submitter_image, submitter.username AS account_submitter_username
      FROM resources
      LEFT JOIN "user" AS submitter ON resources.submitted_by_user_id = submitter.id
      WHERE resources.slug = ?
      LIMIT 1
    `).bind(slug).first<ResourceRow>()
  }
  if (!row) return Response.json({ error: "Resource not found." }, { status: 404 })

  return Response.json({ resource: toResource(row) }, {
    headers: { "Cache-Control": publicRow ? "public, max-age=30, stale-while-revalidate=60" : "private, no-store" },
  })
}

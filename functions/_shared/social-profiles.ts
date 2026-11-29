export interface SocialProfileLink {
  provider: "github" | "discord"
  label: string
  href: string
}

interface LinkedSocialAccount {
  userId?: string
  accountId: string
  providerId: string
  accessToken: string | null
}

async function resolveSocialAccounts(results: LinkedSocialAccount[]): Promise<Map<string, SocialProfileLink[]>> {
  const linksByUser = new Map<string, SocialProfileLink[]>()
  const links = await Promise.all(results.map(async (account): Promise<SocialProfileLink[]> => {
    if (account.providerId === "github" && account.accessToken) {
      try {
        const response = await fetch("https://api.github.com/user", {
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${account.accessToken}`,
            "User-Agent": "FunkinArchive",
          },
          signal: AbortSignal.timeout(3000),
        })
        if (response.ok) {
          const profile = await response.json() as { login?: unknown }
          if (typeof profile.login === "string" && /^[A-Za-z0-9-]{1,39}$/.test(profile.login)) {
            return [{ provider: "github", label: profile.login, href: `https://github.com/${encodeURIComponent(profile.login)}` }]
          }
        }
      } catch {
                                                                                                 
      }
      return []
    }
    if (account.providerId === "discord" && /^\d{17,20}$/.test(account.accountId)) {
      let label = "Discord"
      if (account.accessToken) {
        try {
          const response = await fetch("https://discord.com/api/users/@me", {
            headers: { Authorization: `Bearer ${account.accessToken}` },
            signal: AbortSignal.timeout(3000),
          })
          if (response.ok) {
            const profile = await response.json() as { username?: unknown; global_name?: unknown }
            const username = typeof profile.global_name === "string" && profile.global_name.trim()
              ? profile.global_name.trim()
              : typeof profile.username === "string" ? profile.username.trim() : ""
            if (username) label = username
          }
        } catch {
                                                                                            
        }
      }
      return [{ provider: "discord", label, href: `https://discord.com/users/${account.accountId}` }]
    }
    return []
  }))
  for (const [index, account] of results.entries()) {
    if (!account.userId) continue
    linksByUser.set(account.userId, [...(linksByUser.get(account.userId) ?? []), ...links[index]])
  }
  for (const [userId, userLinks] of linksByUser) {
    linksByUser.set(userId, userLinks.sort((left, right) => left.provider.localeCompare(right.provider)))
  }
  return linksByUser
}

export async function getSocialProfileLinks(db: D1Database, userId: string): Promise<SocialProfileLink[]> {
  const { results } = await db.prepare(`
    SELECT accountId, providerId, accessToken
    FROM "account"
    WHERE userId = ? AND providerId IN ('github', 'discord')
  `).bind(userId).all<LinkedSocialAccount>()
  const accounts = results.map((account) => ({ ...account, userId }))
  const linksByUser = await resolveSocialAccounts(accounts)
  return linksByUser.get(userId) ?? []
}

export async function getSocialProfileLinksForUsers(db: D1Database, userIds: string[]): Promise<Map<string, SocialProfileLink[]>> {
  if (!userIds.length) return new Map()
  const placeholders = userIds.map(() => "?").join(",")
  const { results } = await db.prepare(`
    SELECT userId, accountId, providerId, accessToken
    FROM "account"
    WHERE userId IN (${placeholders}) AND providerId IN ('github', 'discord')
  `).bind(...userIds).all<LinkedSocialAccount>()
  return resolveSocialAccounts(results)
}

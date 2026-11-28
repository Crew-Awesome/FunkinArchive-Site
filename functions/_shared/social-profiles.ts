export interface SocialProfileLink {
  provider: "github" | "discord"
  label: string
  href: string
}

interface LinkedSocialAccount {
  accountId: string
  providerId: string
  accessToken: string | null
}

export async function getSocialProfileLinks(db: D1Database, userId: string): Promise<SocialProfileLink[]> {
  const { results } = await db.prepare(`
    SELECT accountId, providerId, accessToken
    FROM "account"
    WHERE userId = ? AND providerId IN ('github', 'discord')
  `).bind(userId).all<LinkedSocialAccount>()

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
  return links.flat().sort((left, right) => left.provider.localeCompare(right.provider))
}

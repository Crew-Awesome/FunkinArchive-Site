import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function AuthPage() {
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  useEffect(() => {
    document.title = "Log in - FunkinArchive"
    return () => { document.title = "Browse - FunkinArchive" }
  }, [])

  async function handleSocialSignIn(provider: "github" | "discord") {
    setError("")
    setPending(true)
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/",
      })
      if (result.error) throw new Error(result.error.message)
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : `Could not sign in with ${provider === "github" ? "GitHub" : "Discord"}. Please try again.`)
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <header className="auth-heading">
          <h1 id="auth-title">Sign in to FunkinArchive</h1>
        </header>
        <Button type="button" variant="outline" className="auth-github-button" disabled={pending} onClick={() => { void handleSocialSignIn("github") }}>
          {pending ? "Connecting..." : "Continue with GitHub"}
        </Button>
        <Button type="button" variant="outline" className="auth-discord-button" disabled={pending} onClick={() => { void handleSocialSignIn("discord") }}>
          {pending ? "Connecting..." : "Continue with Discord"}
        </Button>
        {error && <p className="auth-feedback" role="alert">{error}</p>}
        <Link className="auth-back" to="/">Back to Browse</Link>
      </section>
    </main>
  )
}

import { useEffect, useId, useState } from "react"
import { Info, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { openWelcomeIntroEvent } from "@/lib/welcome-intro"

const introStorageKey = "funkin-archive:welcome-intro:v1"

function hasSeenIntro() {
  try {
    return window.localStorage.getItem(introStorageKey) === "seen"
  } catch {
    return false
  }
}

export function FirstVisitIntro() {
  const titleId = useId()
  const descriptionId = useId()
  const [open, setOpen] = useState(() => !hasSeenIntro())

  useEffect(() => {
    function showIntro() { setOpen(true) }
    window.addEventListener(openWelcomeIntroEvent, showIntro)
    return () => window.removeEventListener(openWelcomeIntroEvent, showIntro)
  }, [])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) return
    try {
      window.localStorage.setItem(introStorageKey, "seen")
    } catch {
                                                                               
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} labelledBy={titleId} describedBy={descriptionId} className="welcome-intro-dialog">
      <header className="ui-dialog-header welcome-intro-header">
        <div>
          <h1 id={titleId}>Welcome to FunkinArchive</h1>
        </div>
        <Button type="button" variant="ghost" size="icon-sm" className="welcome-intro-close" aria-label="Close welcome message" onClick={() => handleOpenChange(false)}><X size={17} /></Button>
      </header>
      <div className="ui-dialog-body welcome-intro-body">
        <p id={descriptionId} className="welcome-intro-about">Hello! This is a community archive for finding and sharing Friday Night Funkin’ mod resources, recreations, and tools. Browse what the community has made and share your own.</p>
        <details className="welcome-intro-full-rules">
          <summary>Read the full community rules</summary>
          <ul>
            <li>Do not submit leaked, stolen, private, or unreleased material, including project files, builds, audio, or assets.</li>
            <li>Downloads must be free and must not require a purchase, subscription, or payment.</li>
            <li>Submissions must be related to Friday Night Funkin’ and use an accurate resource type.</li>
            <li>Do not claim another person’s work as your own. Credit original creators and identify recreations honestly when known.</li>
            <li>Avoid duplicate entries, misleading titles, broken links, and links that hide what they download.</li>
            <li>No racism, hate speech, harassment, threats, doxxing, impersonation, raids, or coordinated disruption.</li>
            <li>Do not link to malware, credential theft, or deceptive download pages.</li>
          </ul>
        </details>
        <p className="welcome-intro-note"><Info size={17} aria-hidden="true" /><span><strong>This isn’t a leaks site.</strong></span></p>
      </div>
      <footer className="ui-dialog-footer welcome-intro-footer">
        <Button type="button" autoFocus onClick={() => handleOpenChange(false)}>Sounds good, let’s browse</Button>
      </footer>
    </Dialog>
  )
}

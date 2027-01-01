import { Moon, Sun } from "lucide-react"
import { useRouterState } from "@tanstack/react-router"
import { Button } from "@/src/components/ui/button"
import { Separator } from "@/src/components/ui/separator"
import { SidebarTrigger } from "@/src/components/ui/sidebar"
import { usePortfolio } from "@/src/context/PortfolioContext"

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { mode, toggleMode } = usePortfolio()

  const title = pathname.startsWith("/admin/stats")
    ? "Stats"
    : pathname.startsWith("/admin/get-interviewed")
      ? "Get Interviewed"
      : pathname.startsWith("/admin/generate-voice")
        ? "Generate Voice"
        : pathname.startsWith("/admin/write-article")
          ? "Write Article"
          : pathname.startsWith("/admin/my-draft")
            ? "My Draft"
            : pathname.startsWith("/admin/article-writer")
              ? "Article Writer"
              : pathname.startsWith("/admin/generate-image")
                ? "Generate Image"
                : pathname.startsWith("/admin/browser-ai/text-generation")
                  ? "Text Generation"
                  : pathname.startsWith("/admin/browser-ai/speech-recognition")
                    ? "Speech Recognition"
                    : pathname.startsWith("/admin/browser-ai/text-to-speech")
                      ? "Text-to-Speech"
                      : pathname.startsWith("/admin/browser-ai/feature-extraction")
                        ? "Feature Extraction"
                        : pathname.startsWith("/admin/browser-ai/translation")
                          ? "Translation"
                          : pathname.startsWith("/admin/browser-ai/text-classification")
                            ? "Text Classification"
                            : pathname.startsWith("/admin/browser-ai/question-answering")
                              ? "Question Answering"
                              : pathname.startsWith("/admin/browser-ai")
                                ? "Browser AI"
                                : "Dashboard"

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">{title}</h1>

        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={toggleMode}
            aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {mode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </div>
    </header>
  )
}

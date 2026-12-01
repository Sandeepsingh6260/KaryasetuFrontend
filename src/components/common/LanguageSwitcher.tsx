import { Globe } from "lucide-react";
import { useTranslation, Language } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border/70 bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors shadow-xs ${className}`}
          title="Change Language"
        >
          <Globe className="size-3.5 text-primary" />
          <span>{language === "hi" ? "हिंदी (HI)" : "English (EN)"}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36 text-xs bg-card border-border shadow-xl">
        <DropdownMenuItem
          onClick={() => setLanguage("en")}
          className={`cursor-pointer flex items-center justify-between py-2 ${
            language === "en" ? "font-bold text-primary bg-primary-soft/40" : ""
          }`}
        >
          <span>English</span>
          <span className="text-[10px] text-muted-foreground uppercase">EN</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setLanguage("hi")}
          className={`cursor-pointer flex items-center justify-between py-2 ${
            language === "hi" ? "font-bold text-primary bg-primary-soft/40" : ""
          }`}
        >
          <span>हिंदी</span>
          <span className="text-[10px] text-muted-foreground uppercase">HI</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

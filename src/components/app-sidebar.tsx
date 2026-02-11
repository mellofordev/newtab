import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Dot, Flower, ImagePlus, Trash2, Link, ArrowRight } from "lucide-react";
import { useState } from "react";
import { widgetRegistry } from "@/lib/widget-registry";
import { widgetStore, toggleWidget } from "@/store/widget";
import {
  wallpaperStore,
  setWallpaper,
  clearWallpaper,
} from "@/store/wallpaper";
import { useStoreValue } from "@simplestack/store/react";

export function AppSidebar() {
  const placements = useStoreValue(widgetStore);
  const wallpaper = useStoreValue(wallpaperStore);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError(false);
    setPreview(null);
  };

  const handlePreview = () => {
    if (!url.trim()) return;
    setError(false);

    const img = new Image();
    img.onload = () => {
      setPreview(url.trim());
      setError(false);
    };
    img.onerror = () => {
      setPreview(null);
      setError(true);
    };
    img.src = url.trim();
  };

  const handleApply = () => {
    if (preview) {
      setWallpaper(preview);
      setDialogOpen(false);
      setUrl("");
      setPreview(null);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setUrl("");
      setPreview(null);
      setError(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (preview) {
        handleApply();
      } else {
        handlePreview();
      }
    }
  };

  return (
    <Sidebar variant="floating">
      <SidebarHeader>
        <SidebarMenuButton>
          <span className="flex flex-row items-center gap-1">
            <Flower className="w-4 h-4" />
            <h1 className="font-instrument-serif font-light italic text-sm">
              newtab
            </h1>
            <span className="font-light">
              <Dot className="w-2 h-2" />
            </span>
          </span>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Widgets</SidebarGroupLabel>
          <SidebarMenu>
            {widgetRegistry.map((widget) => {
              const isActive = placements.some((p) => p.widgetId === widget.id);
              return (
                <SidebarMenuItem key={widget.id}>
                  <SidebarMenuButton onClick={() => toggleWidget(widget.id)}>
                    <span className="flex items-center gap-2 w-full">
                      <span className="text-sm">{widget.icon}</span>
                      <span>{widget.name}</span>
                      {isActive && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />
                      )}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Wallpaper</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setDialogOpen(true)}>
                <span className="flex items-center gap-2 w-full">
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {wallpaper ? "Change Wallpaper" : "Set Wallpaper"}
                  </span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {wallpaper && (
              <>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={clearWallpaper}>
                    <span className="flex items-center gap-2 w-full">
                      <Trash2 className="w-4 h-4" />
                      <span>Remove Wallpaper</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <div className="px-2 pt-1">
                    <div
                      className="w-full h-16 rounded-lg bg-cover bg-center border border-white/[0.06]"
                      style={{ backgroundImage: `url(${wallpaper})` }}
                    />
                  </div>
                </SidebarMenuItem>
              </>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />

      {/* Wallpaper URL Dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent showCloseButton={false} className="p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Wallpaper</DialogTitle>
            <DialogDescription>Paste an image URL</DialogDescription>
          </DialogHeader>

          {/* URL Input */}
          <div className="px-6">
            <div className="flex items-center gap-3 bg-white/[0.05] border border-white/[0.08] rounded-2xl px-4 py-3">
              <Link className="w-4 h-4 text-white/30 shrink-0" />
              <input
                type="url"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="https://..."
                className="bg-transparent text-white text-sm w-full outline-none placeholder:text-white/20"
                autoFocus
              />
              <button
                onClick={preview ? handleApply : handlePreview}
                disabled={!url.trim()}
                className="shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all hover:scale-[1.1] hover:bg-white/20 active:scale-[0.95] disabled:opacity-20 disabled:hover:scale-100"
              >
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

            {error && (
              <p className="text-red-400/70 text-[10px] font-dot mt-2 px-1 tracking-wider uppercase">
                Could not load image
              </p>
            )}
          </div>

          {/* Preview */}
          <div className="px-6 pb-6">
            {preview ? (
              <div className="space-y-3">
                <div
                  className="w-full h-36 rounded-2xl bg-cover bg-center border border-white/[0.06]"
                  style={{ backgroundImage: `url(${preview})` }}
                />
                <button
                  onClick={handleApply}
                  className="w-full py-3 rounded-2xl bg-white text-black text-sm font-dot tracking-wider uppercase transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  Apply
                </button>
              </div>
            ) : (
              <div className="w-full h-36 rounded-2xl border border-dashed border-white/[0.08] flex items-center justify-center">
                <span className="text-white/15 text-[10px] font-dot tracking-widest uppercase">
                  Preview
                </span>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Sidebar>
  );
}

import { useState, useEffect } from "react";
import { useStoreValue } from "@simplestack/store/react";
import {
  inspoStore,
  addInspo,
  removeInspo,
  extractDomain,
  refetchMissingMetadata,
} from "@/store/inspo";
import type { InspoItem } from "@/store/inspo";
import { Plus, Pencil, Link, ArrowRight, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";

function getFaviconUrl(url: string) {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return "";
  }
}

function ItemCard({ item, editMode }: { item: InspoItem; editMode: boolean }) {
  const hasOgImage = !!item.ogImage;
  const loading = !item.metaFetched;

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => editMode && e.preventDefault()}
      className="relative group rounded-2xl bg-white/[0.04] border border-white/[0.06] overflow-hidden flex flex-col hover:bg-white/[0.07] transition-colors"
    >
      {/* Delete button (edit mode) */}
      {editMode && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            removeInspo(item.id);
          }}
          className="z-50 absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <span className="text-xs font-bold leading-none">×</span>
        </button>
      )}

      {/* OG Image or favicon fallback */}
      {hasOgImage ? (
        <div
          className="w-full h-24 bg-cover bg-center"
          style={{ backgroundImage: `url(${item.ogImage})` }}
        />
      ) : (
        <div className="w-full h-20 flex items-center justify-center bg-white/[0.02]">
          {loading ? (
            <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
          ) : (
            <img
              src={getFaviconUrl(item.url)}
              alt=""
              className="w-8 h-8 rounded-md"
            />
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        {/* Title */}
        <p className="text-white text-[13px] font-medium line-clamp-2 leading-snug">
          {item.title}
        </p>

        {/* Description */}
        {item.description && (
          <p className="text-white/30 text-[11px] line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}

        {/* Domain + type badge */}
        <div className="flex items-center justify-between mt-auto pt-1.5">
          <span className="text-white/25 text-[10px] truncate max-w-[60%]">
            {extractDomain(item.url)}
          </span>
          <span className="flex items-center gap-1 text-[9px] text-white/30 uppercase tracking-wider shrink-0">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.type === "x-post" ? "bg-blue-400" : "bg-green-400"
              }`}
            />
            {item.type === "x-post" ? "X" : "Web"}
          </span>
        </div>
      </div>
    </a>
  );
}

export default function InspoWidget() {
  const items = useStoreValue(inspoStore);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [url, setUrl] = useState("");
  const [drawerUrl, setDrawerUrl] = useState("");
  const [error, setError] = useState("");
  const [drawerError, setDrawerError] = useState("");

  // On mount, re-fetch metadata for items that don't have it yet
  useEffect(() => {
    refetchMissingMetadata();
  }, []);

  // Get unique favicons by domain (max 5 shown)
  const uniqueFavicons = items
    .reduce<string[]>((acc, item) => {
      const favicon = getFaviconUrl(item.url);
      if (favicon && !acc.includes(favicon)) acc.push(favicon);
      return acc;
    }, [])
    .slice(0, 5);
  const extraCount =
    new Set(
      items.map((i) => {
        try {
          return new URL(i.url).hostname;
        } catch {
          return i.url;
        }
      }),
    ).size - 5;

  const handleCardClick = () => {
    setDrawerOpen(true);
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDialogOpen(true);
    setUrl("");
    setError("");
  };

  const handleDrawerClose = (open: boolean) => {
    setDrawerOpen(open);
    if (!open) {
      setEditMode(false);
      setDrawerUrl("");
      setDrawerError("");
    }
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setUrl("");
      setError("");
    }
  };

  const tryAddUrl = (input: string, setErr: (e: string) => void): boolean => {
    const trimmed = input.trim();
    if (!trimmed) return false;

    try {
      new URL(trimmed);
    } catch {
      setErr("Enter a valid URL");
      return false;
    }

    if (items.some((item) => item.url === trimmed)) {
      setErr("Already saved");
      return false;
    }

    addInspo({ url: trimmed });
    return true;
  };

  const handleDialogSubmit = () => {
    if (tryAddUrl(url, setError)) {
      setUrl("");
      setError("");
      setDialogOpen(false);
    }
  };

  const handleDrawerSubmit = () => {
    if (tryAddUrl(drawerUrl, setDrawerError)) {
      setDrawerUrl("");
      setDrawerError("");
    }
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleDialogSubmit();
    }
  };

  const handleDrawerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleDrawerSubmit();
    }
  };

  return (
    <>
      {/* Card face */}
      <div
        className="-m-5 rounded-[20px] flex flex-col min-h-[200px] cursor-pointer select-none"
        style={{ background: "#f5f3ef" }}
        onClick={handleCardClick}
      >
        {/* Pin dots */}
        <div className="flex justify-between px-5 pt-4">
          <div className="w-2 h-2 rounded-full bg-black/10" />
          <div className="w-2 h-2 rounded-full bg-black/10" />
        </div>

        {items.length > 0 ? (
          <>
            {/* Stacked favicons centered */}
            <div className="flex-1 flex items-center justify-center px-5">
              <div className="flex items-center">
                {uniqueFavicons.map((favicon, i) => (
                  <img
                    key={favicon}
                    src={favicon}
                    alt=""
                    className="w-9 h-9 rounded-full border-[3px] border-[#f5f3ef] bg-white object-cover"
                    style={{
                      marginLeft: i === 0 ? 0 : -10,
                      zIndex: uniqueFavicons.length - i,
                    }}
                  />
                ))}
                {extraCount > 0 && (
                  <span
                    className="w-9 h-9 rounded-full border-[3px] border-[#f5f3ef] bg-black/[0.06] flex items-center justify-center text-[10px] font-medium text-[#8a8a8a]"
                    style={{ marginLeft: -10, zIndex: 0 }}
                  >
                    +{extraCount}
                  </span>
                )}
              </div>
            </div>

            {/* Item count + action button */}
            <div className="flex items-center justify-between px-5 pb-4">
              <span className="text-[11px] text-[#8a8a8a] tracking-wider font-medium">
                {items.length} {items.length === 1 ? "link" : "links"}
              </span>
              <button
                onClick={handleAddClick}
                className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-white" />
              </button>
            </div>
          </>
        ) : (
          /* Empty state */
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-5">
            <button
              onClick={handleAddClick}
              className="w-12 h-12 rounded-full border-2 border-dashed border-black/15 flex items-center justify-center hover:border-black/25 transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5 text-black/25" />
            </button>
            <p className="text-[#8a8a8a] text-xs text-center">
              Save inspiration links here
            </p>
          </div>
        )}
      </div>

      {/* Quick-add dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent showCloseButton={false} className="p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Add Inspo</DialogTitle>
            <DialogDescription>Paste a link to save</DialogDescription>
          </DialogHeader>

          <div className="px-6">
            <div className="flex items-center gap-3 bg-white/[0.05] border border-white/[0.08] rounded-2xl px-4 py-3">
              <Link className="w-4 h-4 text-white/30 shrink-0" />
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                }}
                onKeyDown={handleDialogKeyDown}
                placeholder="https://..."
                className="bg-transparent text-white text-sm w-full outline-none placeholder:text-white/20"
                autoFocus
              />
              <button
                onClick={handleDialogSubmit}
                disabled={!url.trim()}
                className="shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all hover:scale-[1.1] hover:bg-white/20 active:scale-[0.95] disabled:opacity-20 disabled:hover:scale-100 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
            {error && (
              <p className="text-red-400/70 text-[10px] font-dot mt-2 px-1 tracking-wider uppercase">
                {error}
              </p>
            )}
          </div>

          <div className="h-6" />
        </DialogContent>
      </Dialog>

      {/* Drawer */}
      <Drawer
        open={drawerOpen}
        onOpenChange={handleDrawerClose}
        direction="right"
      >
        <DrawerContent>
          <DrawerHeader className="flex flex-row items-center justify-between pr-14">
            <div>
              <DrawerTitle>Inspo</DrawerTitle>
              <DrawerDescription className="mt-1">
                {items.length} {items.length === 1 ? "item" : "items"} saved
              </DrawerDescription>
            </div>
            {items.length > 0 && (
              <button
                onClick={() => setEditMode(!editMode)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  editMode
                    ? "bg-white/20 text-white"
                    : "bg-white/[0.06] text-white/40 hover:text-white/60"
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </DrawerHeader>

          {/* Add URL input in drawer */}
          <div className="px-6 pb-4">
            <div className="flex items-center gap-3 bg-white/[0.05] border border-white/[0.08] rounded-2xl px-4 py-3">
              <Link className="w-4 h-4 text-white/30 shrink-0" />
              <input
                type="url"
                value={drawerUrl}
                onChange={(e) => {
                  setDrawerUrl(e.target.value);
                  setDrawerError("");
                }}
                onKeyDown={handleDrawerKeyDown}
                placeholder="Paste a link..."
                className="bg-transparent text-white text-sm w-full outline-none placeholder:text-white/20"
              />
              <button
                onClick={handleDrawerSubmit}
                disabled={!drawerUrl.trim()}
                className="shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all hover:scale-[1.1] hover:bg-white/20 active:scale-[0.95] disabled:opacity-20 disabled:hover:scale-100 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
            {drawerError && (
              <p className="text-red-400/70 text-[10px] font-dot mt-2 px-1 tracking-wider uppercase">
                {drawerError}
              </p>
            )}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 gap-3 px-6 pb-6 overflow-y-auto">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} editMode={editMode} />
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType
} from "react";

export function DeferredProjectBrief() {
  const hostRef = useRef<HTMLDivElement>(null);
  const loadPromiseRef = useRef<Promise<void> | null>(null);
  const [failed, setFailed] = useState(false);
  const [Interactive, setInteractive] = useState<ComponentType | null>(null);

  const loadInteractive = useCallback(() => {
    if (Interactive || loadPromiseRef.current) return;

    loadPromiseRef.current = import("./ProjectBriefInteractive").then(
      (module) => setInteractive(() => module.ProjectBriefInteractive),
      () => setFailed(true)
    );
  }, [Interactive]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || Interactive) return;

    const handleHashChange = () => {
      if (window.location.hash === "#project-form") {
        loadInteractive();
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);

    if (!("IntersectionObserver" in window)) {
      loadInteractive();
      return () => window.removeEventListener("hashchange", handleHashChange);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadInteractive();
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(host);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [Interactive, loadInteractive]);

  return (
    <div
      id="project-form"
      ref={hostRef}
      className="scroll-mt-24"
      onFocusCapture={loadInteractive}
      onPointerEnter={loadInteractive}
      onPointerDown={loadInteractive}
    >
      {Interactive ? (
        <Interactive />
      ) : (
        <div
          role="status"
          className="border border-white/10 bg-[#080b11] p-6 sm:p-8"
        >
          {failed ? (
            <>
              <p>We couldn’t load the project form.</p>
              <button
                type="button"
                className="mt-3 min-h-11 underline"
                onClick={() => {
                  // A failed chunk can stay cached until a fresh document loads.
                  window.history.replaceState(window.history.state, "", "#project-form");
                  window.location.reload();
                }}
              >
                Reload project form
              </button>
            </>
          ) : (
            <p className="border-l-2 border-[#8be9ff]/50 pl-5 text-[#8be9ff]">
              Loading the project form…
            </p>
          )}
        </div>
      )}
    </div>
  );
}

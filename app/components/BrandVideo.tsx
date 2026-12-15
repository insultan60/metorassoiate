"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* Homepage brand section: short text on the left, the 4-second Metro
 * Associates logo animation in a framed card on the right.
 *
 * Kept off the first screen on purpose: the hero image and headline are what
 * Google measures for loading speed (LCP), and a 1.5 MB video there would
 * slow them down. Here nothing is downloaded until the card is about to
 * scroll into view. It plays once, muted, and stays on the final logo frame.
 * The page text is ordinary HTML, so nothing here depends on the video for
 * SEO. */

const VIDEO_SRC = "/videos/metro-brand.mp4";

export default function BrandVideo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Autoplay can be refused (e.g. data saver); the card then stays dark.
    if (load) videoRef.current?.play().catch(() => {});
  }, [load]);

  return (
    <section id="brand" className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <span className="mono-label text-amber-500">{"//"} Who we are</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              One firm, every engineering discipline
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate text-pretty">
              Civil, MEP, water, bridge, inspection and municipal. Our recruiters
              work by discipline from eight offices across the US, so every
              candidate we send has been screened by someone who knows the work.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact"
                className="mono-label inline-flex justify-center border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
              >
                {"Hire with us →"}
              </Link>
              <Link
                href="/careers"
                className="mono-label inline-flex justify-center border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
              >
                {"Find a job →"}
              </Link>
            </div>
          </div>

          <div
            ref={frameRef}
            className="corners relative isolate order-first aspect-video lg:order-none overflow-hidden border border-navy-950/10 bg-navy-950"
          >
            {load && (
              <video
                ref={videoRef}
                src={VIDEO_SRC}
                muted
                playsInline
                autoPlay
                preload="auto"
                aria-hidden
                className="absolute inset-0 -z-10 h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

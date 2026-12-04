"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef } from "react";

import { stepThrough } from "@/app/lib/filters";
import { customerImage, orderImage } from "@/app/lib/images";

// How far (in px) a finger must move sideways to count as a swipe.
const SWIPE_DISTANCE = 50;

// Display sizes for the large images. Shared by the visible images and the
// preloader, so both request exactly the same URLs.
const CUSTOMER_SIZE = { width: 217, height: 488 };
const ORDER_SIZE = { width: 221, height: 552 };

/**
 * Downloads a customer's large images in the background, without adding them
 * to the page. The browser then shows them instantly when they're needed.
 */
function preloadLargeImages(name: string) {
  for (const [src, size] of [
    [customerImage(name), CUSTOMER_SIZE],
    [orderImage(name), ORDER_SIZE],
  ] as const) {
    const { props } = getImageProps({ src, alt: "", ...size });
    const img = new window.Image();
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
  }
}

function LargeImages({ name }: { name: string }) {
  return (
    <>
      <Image
        src={customerImage(name)}
        alt={name}
        {...CUSTOMER_SIZE}
        className="h-full w-full object-contain object-bottom"
      />
      <Image
        src={orderImage(name)}
        alt={`${name} order`}
        {...ORDER_SIZE}
        className="h-full w-full object-contain object-bottom"
      />
    </>
  );
}

/**
 * Shows one customer and their order at full size, with previous/next
 * navigation through the current results. Closed when name is null.
 */
export default function OrderDialog({
  name,
  names,
  onChange,
  onClose,
}: {
  name: string | null;
  /** The customers currently shown in the results, in order. */
  names: string[];
  onChange: (name: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (name && !dialog.open) dialog.showModal();
    if (!name && dialog.open) dialog.close();
  }, [name]);

  const index = name ? names.indexOf(name) : -1;
  const canBrowse = index !== -1 && names.length > 1;

  // Wraps around: next from the last customer goes back to the first.
  const go = (step: 1 | -1) => {
    if (!canBrowse || !name) return;
    onChange(stepThrough(names, name, step));
  };

  // Load the previous and next customers in the background, so stepping
  // through is instant.
  const prev = canBrowse && name ? stepThrough(names, name, -1) : null;
  const next = canBrowse && name ? stepThrough(names, name, 1) : null;
  useEffect(() => {
    for (const neighbour of new Set([prev, next])) {
      if (neighbour) preloadLargeImages(neighbour);
    }
  }, [prev, next]);

  const navButton =
    "shrink-0 rounded-lg border px-3 py-1 bg-[#d5e0c5] hover:brightness-95 disabled:opacity-40";

  return (
    <dialog
      ref={ref}
      aria-labelledby="order-dialog-title"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      // A click on the dialog element itself (not its content) is a click on the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      // A fixed size, so nothing moves when stepping between customers. On narrow
      // screens the height shrinks with the width, so there is no empty gap.
      className="m-auto h-[min(44rem,92dvh,calc(125vw_+_6rem))] w-[min(34rem,95vw)] rounded-xl bg-[#e2edd1] p-0 text-black shadow-xl backdrop:bg-black/60"
    >
      {name && (
        <div
          className="flex h-full flex-col p-4 sm:p-6"
          onTouchStart={(e) => {
            const t = e.touches[0];
            touchStart.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            // Only count clearly sideways movement, so scrolling isn't mistaken for a swipe.
            if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
              go(dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className="mb-4 flex shrink-0 items-center justify-between gap-6">
            <h2 id="order-dialog-title" className="min-w-0 truncate text-xl font-bold">
              {name}
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="shrink-0 rounded-lg border px-3 py-1 bg-[#d5e0c5] hover:brightness-95"
            >
              Close
            </button>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-1 gap-4">
            <LargeImages key={name} name={name} />
          </div>
          {/* Always takes its space (hidden with one result), so the layout never shifts. */}
          <div
            className={`mt-4 flex shrink-0 items-center justify-between gap-2 ${
              canBrowse ? "" : "invisible"
            }`}
          >
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous customer"
              aria-keyshortcuts="ArrowLeft"
              className={navButton}
            >
              ← Prev
            </button>
            <span className="whitespace-nowrap text-center text-sm text-gray-700" aria-live="polite">
              {index + 1} of {names.length}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next customer"
              aria-keyshortcuts="ArrowRight"
              className={navButton}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

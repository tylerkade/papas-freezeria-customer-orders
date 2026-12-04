import Image from "next/image";
import React, { useState } from "react";

import type { CustomerCardProps } from "@/app/lib/definitions";
import { customerImage, orderImage } from "@/app/lib/images";

type ImageState = "loading" | "loaded" | "failed";

function MissingImage({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-32 items-center justify-center rounded-md border border-dashed border-gray-500 p-2 text-xs text-gray-600">
      {label} unavailable
    </div>
  );
}

function CustomerCard({ name, onSelect }: CustomerCardProps) {
  const [customerState, setCustomerState] = useState<ImageState>("loading");
  const [orderState, setOrderState] = useState<ImageState>("loading");

  // Show the card once both images have finished, whether they loaded or not,
  // so one broken image can't leave the card stuck on its placeholder.
  const isSettled = customerState !== "loading" && orderState !== "loading";

  return (
    <div className="relative">
      {!isSettled && (
        <div className="absolute inset-0 z-10" aria-hidden="true">
          <div className="h-full w-full p-4 rounded-lg shadow bg-[#d5e0c5]">
            <div className="h-full w-full rounded-md bg-[#c3d1ae] animate-pulse" />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSelect(name)}
        aria-haspopup="dialog"
        aria-label={`Show ${name}'s order larger`}
        className={`block w-full cursor-zoom-in border p-4 rounded-lg shadow text-center bg-[#d5e0c5] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4d6b35] transition duration-500 ${
          isSettled ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="block font-bold text-lg mb-2">{name}</span>
        <span className="grid grid-cols-2 gap-2">
          {customerState === "failed" ? (
            <MissingImage label="Picture" />
          ) : (
            <Image
              src={customerImage(name)}
              alt={name}
              width={114}
              height={256}
              onLoad={() => setCustomerState("loaded")}
              onError={() => setCustomerState("failed")}
              className="mx-auto my-auto"
            />
          )}
          {orderState === "failed" ? (
            <MissingImage label="Order" />
          ) : (
            <Image
              src={orderImage(name)}
              alt={`${name} order`}
              width={114}
              height={256}
              onLoad={() => setOrderState("loaded")}
              onError={() => setOrderState("failed")}
              className="mx-auto"
            />
          )}
        </span>
      </button>
    </div>
  );
}

export default CustomerCard;

"use client";

import { useEffect, useRef } from "react";
import {
  buildViewContentPayload,
  newMetaEventId,
  reportMetaBrowserEvent,
} from "@/lib/site/meta-events";

type Props = {
  slug: string;
  coffeeId: string;
  name: string;
  value: number;
};

/** ViewContent al abrir la ficha de un café. */
export function MetaViewContent({ slug, coffeeId, name, value }: Props) {
  const sentForSlug = useRef<string | null>(null);

  useEffect(() => {
    if (sentForSlug.current === slug) return;
    sentForSlug.current = slug;
    reportMetaBrowserEvent(
      "ViewContent",
      buildViewContentPayload({ slug, coffeeId, name, value }),
      newMetaEventId(),
    );
  }, [slug, coffeeId, name, value]);

  return null;
}

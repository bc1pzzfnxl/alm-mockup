"use client";

import { useSearchParams } from "next/navigation";

import { ItemFormView } from "./item-form-view";
import { parseItemType } from "@/lib/items";

/** Reads the optional ?type= argument for /items/new and renders the create form. */
export function NewItemView() {
  const searchParams = useSearchParams();
  return <ItemFormView initialType={parseItemType(searchParams.get("type"))} />;
}

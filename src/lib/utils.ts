import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 合并 class 名，供 shadcn/ui 组件使用
 * @see https://ui.shadcn.com/docs
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

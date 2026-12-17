import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof HugeiconsIcon>;

/** Hugeicons Stroke Rounded, one size scale: 16 / 20 / 24. Decorative by default. */
export function Icon({ size = 20, ...rest }: Props) {
  return <HugeiconsIcon size={size} aria-hidden="true" {...rest} />;
}

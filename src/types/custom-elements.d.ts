import type React from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "paint-app": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

export {};

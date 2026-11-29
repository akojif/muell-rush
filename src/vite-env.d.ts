/// <reference types="vite/client" />
import 'preact';

declare module 'preact' {
  namespace JSX {
    // Allow CSS custom properties such as { '--bin': '#fff' } in style objects.
    interface CSSProperties {
      [key: `--${string}`]: string | number;
    }
  }
}

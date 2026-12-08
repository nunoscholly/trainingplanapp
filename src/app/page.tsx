"use client";

import dynamic from "next/dynamic";

// The app lives entirely in the browser (IndexedDB), so skip server rendering.
const App = dynamic(() => import("@/components/App"), { ssr: false });

export default function Page() {
  return <App />;
}

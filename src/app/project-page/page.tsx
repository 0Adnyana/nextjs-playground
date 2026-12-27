import type { Metadata } from "next";

import { SonoCatPage } from "./sonocat-page";

export const metadata: Metadata = {
  title: "Project page",
  description: "SonoCat project page with a filled title that settles into an outlined bar and fills as you read.",
};

export default function Page() {
  return <SonoCatPage />;
}

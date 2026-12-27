import type { Metadata } from "next";

import { SonoCatPage } from "./sonocat-page";

export const metadata: Metadata = {
  title: "Project page",
  description: "SonoCat project page with a title that settles into a bar.",
};

export default function Page() {
  return <SonoCatPage />;
}

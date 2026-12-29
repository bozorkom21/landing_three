import type { Metadata } from "next";
import { MotionLab } from "./motion-lab";

export const metadata: Metadata = {
  title: "Scroll & Motion Lab | Landing Three",
  description: "Isolated engineering demonstration of scroll and motion effects.",
  robots: { index: false, follow: false },
};

export default function MotionLabPage() {
  return <MotionLab />;
}

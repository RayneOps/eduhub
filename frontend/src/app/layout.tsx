import type { Metadata } from "next";
import { ConnectionStatus } from "@/components/ConnectionStatus";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RayneOps EduHub", template: "%s · RayneOps EduHub" },
  applicationName: "RayneOps EduHub",
  description: "We teach the things school often leaves out. A free RayneOps initiative for curious learners across Africa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="min-h-dvh"><ConnectionStatus />{children}</body></html>;
}

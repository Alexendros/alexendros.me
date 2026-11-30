import type { Metadata } from "next";
import { NotFoundContent } from "./not-found-content";

export const metadata: Metadata = {
  title: "404 — Página no encontrada",
  description: "La página que buscas no existe o ha sido movida.",
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundContent />;
}

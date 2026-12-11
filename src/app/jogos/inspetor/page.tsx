import type { Metadata } from "next";
import { Ps1AssetInspector } from "@/components/minigames/Ps1AssetInspector";

export const metadata: Metadata = {
  title: "Inspetor 3D · GLBs e Props | WenDu",
  description: "Visualizador e inspetor 3D de modelos GLB, animações e props dos minijogos PS1.",
};

export default function JogosInspetorPage() {
  return <Ps1AssetInspector />;
}


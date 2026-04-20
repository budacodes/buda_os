import { ReactApp } from "@/apps/zenban";
import { Palette, Settings, Square } from "lucide-react";
import { LuSquareKanban } from "react-icons/lu";
import { SettingsApp } from "../../apps/settings";
import AngularPaint from "../../apps/_angular/_angular";
import VanillaPaint from "../../apps/dharmadraw";

export interface AppDefinition {
  id: string;
  name: string;
  icon: React.ComponentType<{ size?: number }>;
  component: React.ComponentType;
  meta: {
    framework: string;
    description: string;
    tech: string[];
    patterns: string[];
    reason: string;
  };
}

export const appRegistry: Record<string, AppDefinition> = {
  settings: {
    id: "settings",
    name: "Settings",
    icon: Settings,
    component: SettingsApp,
    meta: {
      framework: "Next.js",
      description: "Configurações do sistema",
      tech: ["Next.js", "TypeScript"],
      patterns: ["Server Components", "API Routes"],
      reason:
        "Next.js é ideal para páginas de configuração com SSR e API integrada.",
    },
  },
  "react-app": {
    id: "react-app",
    name: "ZenBan",
    icon: LuSquareKanban,
    component: ReactApp,
    meta: {
      framework: "React",
      description:
        "Interface dinâmica com gerenciamento de estado global",
      tech: ["React", "Zustand", "Tailwind"],
      patterns: [
        "Hooks",
        "Global State",
        "Component Composition",
      ],
      reason:
        "React foi escolhido pela flexibilidade e controle fino de estado.",
    },
  },
  "vanilla-app": {
    id: "vanilla-app",
    name: "DharmaDraw",
    icon: Palette,
    component: VanillaPaint,
    meta: {
      framework: "Vanilla",
      description: "lorem ipsum",
      tech: ["HTML", "CSS", "Javascript"],
      patterns: ["Dependency Injection", "Services"],
      reason:
        "Angular foi escolhido pela estrutura robusta e escalabilidade.",
    },
  },
  "angular-app": {
    id: "angular-app",
    name: "angular-app",
    icon: Square,
    component: AngularPaint,
    meta: {
      framework: "Angular",
      description:
        "Dashboard estruturado com formulários complexos",
      tech: ["Angular", "RxJS"],
      patterns: ["Dependency Injection", "Services"],
      reason:
        "Angular foi escolhido pela estrutura robusta e escalabilidade.",
    },
  },

  "vue-app": {
    id: "vue-app",
    name: "Realtime Panel",
    icon: Square,
    component: ReactApp,
    meta: {
      framework: "Vue",
      description: "Painel reativo com bindings simples",
      tech: ["Vue 3", "Composition API"],
      patterns: ["Reactivity", "Computed"],
      reason:
        "Vue permite reatividade mais simples e menos boilerplate.",
    },
  },
  // adicionar jogos por exemplo usando o P5JS
  // adicionar algo que faça sentido usando Three.JS
};

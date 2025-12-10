export enum ProjectType {
  MAQUETE = "maquete-arquitetonica",
  PLANTA = "planta-humanizada",
  ISOMETRICA = "construcao-isometrica",
  DEMOLICAO = "demolicao",
  INTERIOR = "interior-design",
  EXTERIOR = "exterior-design"
}

export enum MediaType {
  IMAGE = "image",
  VIDEO = "video"
}

export interface GenerationResult {
  id: string;
  type: ProjectType;
  prompt: string;
  enhancedPrompt: string;
  mediaUrl: string;
  mediaType: MediaType;
  createdAt: Date;
}

export interface PromptModule {
  id: ProjectType;
  label: string;
  description: string;
  template: string;
}

export const ARCHITECTURE_MODULES: Record<string, PromptModule> = {
  [ProjectType.MAQUETE]: {
    id: ProjectType.MAQUETE,
    label: "Maquete Arquitetônica",
    description: "Volumetria real com iluminação HDRI de estúdio.",
    template: "Crie maquete com volumetria real, paisagismo, iluminação HDRI, acabamento de museu."
  },
  [ProjectType.PLANTA]: {
    id: ProjectType.PLANTA,
    label: "Planta Humanizada",
    description: "Vista superior técnica com texturas realistas.",
    template: "Gerar planta baixa com mobiliário e escala humanizada, texturas de piso realistas, sombras suaves."
  },
  [ProjectType.ISOMETRICA]: {
    id: ProjectType.ISOMETRICA,
    label: "Construção Isométrica",
    description: "Detalhamento técnico explodido.",
    template: "Desenho técnico isométrico com cortes explodidos, mostrando camadas estruturais, tubulações e materiais."
  },
  [ProjectType.DEMOLICAO]: {
    id: ProjectType.DEMOLICAO,
    label: "Simulação de Demolição",
    description: "Análise estrutural e engenharia reversa.",
    template: "Simulação de demolição com engenharia civil, mostrando pontos de tensão, escombros realistas e estrutura exposta."
  },
  [ProjectType.INTERIOR]: {
    id: ProjectType.INTERIOR,
    label: "Interior Design",
    description: "Design de luxo com iluminação física correta.",
    template: "Design de interiores realista com materiais PBR, iluminação global, atmosfera aconchegante e mobiliário de alta qualidade."
  },
  [ProjectType.EXTERIOR]: {
    id: ProjectType.EXTERIOR,
    label: "Exterior Design",
    description: "Fachadas monumentais e paisagismo.",
    template: "Fachada com paisagismo, shader realista, iluminação natural, contexto urbano ou natural integrado."
  }
};
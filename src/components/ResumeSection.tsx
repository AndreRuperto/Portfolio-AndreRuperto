import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Briefcase, GraduationCap, ChevronDown, ChevronUp, Images, X, ChevronLeft, ChevronRight } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import { arquivoDaLogo } from "@/lib/desenhos";
import formatura1 from "@/assets/images/formatura-1.jpg";
import formatura2 from "@/assets/images/formatura-2.jpg";

const graduationPhotos = [
  { src: formatura1, alt: "André recebendo o certificado de Láurea Acadêmica na cerimônia de formatura" },
  { src: formatura2, alt: "Certificado de Láurea Acadêmica - UDF" },
];

const Lightbox = ({ initialIndex, onClose }: { initialIndex: number; onClose: () => void }) => {
  const [current, setCurrent] = useState(initialIndex);

  const prev = useCallback(() => setCurrent(i => (i - 1 + graduationPhotos.length) % graduationPhotos.length), []);
  const next = useCallback(() => setCurrent(i => (i + 1) % graduationPhotos.length), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, prev, next]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
        onClick={onClose}
      >
        <X className="w-6 h-6" />
      </button>

      <button
        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
        onClick={e => { e.stopPropagation(); prev(); }}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <img
        src={graduationPhotos[current].src}
        alt={graduationPhotos[current].alt}
        className="max-h-[90vh] max-w-[80vw] object-contain rounded-xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      />

      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
        onClick={e => { e.stopPropagation(); next(); }}
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div className="absolute bottom-4 flex gap-2">
        {graduationPhotos.map((_, i) => (
          <button
            key={i}
            onClick={e => { e.stopPropagation(); setCurrent(i); }}
            className={`w-2 h-2 rounded-full transition-colors ${i === current ? "bg-primary" : "bg-white/40"}`}
          />
        ))}
      </div>
    </div>,
    document.body
  );
};

const GraduationGallery = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <button
        onClick={() => setLightboxIndex(0)}
        className="mt-4 flex min-h-6 items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
      >
        <Images className="w-4 h-4" />
        Ver fotos da formatura
      </button>

      {lightboxIndex !== null && (
        <Lightbox initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </>
  );
};

const BULLETS_PREVIEW = 2;

const ExperienceCard = ({ item, calculateDuration }: {
  item: { period: string; startDate: string; endDate: string | null; title: string; company: string; /** Logos do que fiz ali (public/desenhos), nunca a marca da empresa. */ logos: string[]; bullets?: string[]; description?: string };
  calculateDuration: (s: string, e: string | null) => string;
}) => {
  const [expanded, setExpanded] = useState(false);
  const bullets = item.bullets ?? [];
  const hasMore = bullets.length > BULLETS_PREVIEW;
  const visible = expanded ? bullets : bullets.slice(0, BULLETS_PREVIEW);

  return (
    <div className="relative pl-8 border-l-2 border-border hover:border-primary transition-colors">
      <div className="absolute left-0 top-0 w-3 h-3 -translate-x-[7px] rounded-full bg-primary" />
      <span className="text-sm text-primary font-mono">
        {item.period} {calculateDuration(item.startDate, item.endDate)}
      </span>
      <h4 className="text-lg font-semibold mt-1">{item.title}</h4>
      <p className="text-muted-foreground text-sm">{item.company}</p>
      <div className="mt-3 flex gap-2" aria-hidden="true">
        {item.logos.map((logo) => (
          <img key={logo} src={arquivoDaLogo(logo)} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-12 w-12" />
        ))}
      </div>
      {bullets.length > 0 ? (
        <>
          <ul className="mt-2 space-y-1 list-disc list-outside pl-4">
            {visible.map((bullet, j) => (
              <li key={j} className="text-muted-foreground text-sm">{bullet}</li>
            ))}
          </ul>
          {hasMore && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex min-h-6 items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              {expanded ? <><ChevronUp className="w-3 h-3" /> Ler menos</> : <><ChevronDown className="w-3 h-3" /> Ler mais</>}
            </button>
          )}
        </>
      ) : (
        <p className="text-muted-foreground mt-2">{item.description ?? ''}</p>
      )}
    </div>
  );
};

const ResumeSection = () => {
  // Função para calcular a duração
  const calculateDuration = (startDate: string, endDate: string | null) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    
    const months = (end.getFullYear() - start.getFullYear()) * 12 + 
                   (end.getMonth() - start.getMonth());
    
    if (months < 12) {
      return `(${months} ${months === 1 ? 'mês' : 'meses'})`;
    }
    
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    
    if (remainingMonths === 0) {
      return `(${years} ${years === 1 ? 'ano' : 'anos'})`;
    }
    
    return `(${years} ${years === 1 ? 'ano' : 'anos'} e ${remainingMonths} ${remainingMonths === 1 ? 'mês' : 'meses'})`;
  };

  const education = [
    {
      period: "2022 - 2025",
      startDate: "2022-01-01",
      endDate: "2025-12-31",
      title: "Graduação em Ciência da Computação",
      institution: "UDF (Centro Universitário do Distrito Federal)",
      description: "Láurea Acadêmica com média 9,39. TCC com nota 10: AcessiVision, app em trio para pessoas com deficiência visual, em que a API Moondream descreve a imagem em áudio (React Native e Fastify).",
    },
  ];

  const experience = [
    {
      period: "Jun/2025 - Out/2026",
      startDate: "2025-06-06",
      endDate: "2026-10-09",
      title: "Desenvolvedor Full Stack Júnior",
      company: "Resende Mori Hutchison",
      logos: ["sistema-interno"],
      bullets: [
        "Levei os indicadores do escritório para o PostgreSQL com views materializadas: a página de métricas, sobre 2,5 milhões de registros, passou a atualizar a cada 2 minutos (depois 10, para poupar o banco), em vez de cargas de 30 minutos a 1 hora.",
        "Construí o sistema interno usado por cerca de 100 pessoas, com mais de 30 módulos em React, Node.js e PostgreSQL. Fui o único desenvolvedor até março de 2026 e, depois, o principal contribuidor de um time de 4.",
        "Levei os dados do MySQL legado para o PostgreSQL com mais de 30 DAGs no Airflow, em cargas incrementais que podem rodar de novo sem duplicar registros.",
        "Automatizei o funil comercial de 16 etapas, a apuração de metas e a geração de documentos com assinatura eletrônica.",
        "Protegi o acesso com JWT em cookie HTTP-only, permissões por perfil, proteção CSRF e limite de requisições, e integrei Autentique, Google Workspace, Blip/WhatsApp, Twilio e Power BI Embedded.",
      ],
    },
    {
      period: "Fev/2026 - Mai/2026",
      startDate: "2026-02-01",
      endDate: "2026-05-31",
      title: "Desenvolvedor Web Freelancer",
      company: "Autônomo, em paralelo à Resende Mori Hutchison",
      logos: ["mangueira-peixoto", "blue-mais"],
      bullets: [
        "Fiz 2 sites sob medida para negócios de Brasília, do planejamento ao deploy, cada um com painel para o cliente mudar o conteúdo sem mexer no código.",
        "Mangueira & Peixoto (Direito Previdenciário): site institucional com painel próprio e login JWT, em React, TypeScript, Node.js, Express, PostgreSQL e Sequelize, no Railway.",
        "Blue+ Acqua Studio (natação e hidroginástica): landing page com 10 seções editáveis pelo painel (turmas, professores, galeria e festivais), em Next.js, TypeScript, Tailwind e PostgreSQL.",
      ],
    },
    {
      period: "Mai/2025 - Jun/2025",
      startDate: "2025-05-12",
      endDate: "2025-06-05",
      title: "Analista de Dados Júnior",
      company: "Resende Mori Hutchison",
      logos: ["sistema-interno"],
      bullets: [
        "Criei painéis em Power BI para todos os setores do escritório: os coordenadores passaram a acompanhar a produtividade do time e a ver gargalos nos processos.",
        "Troquei relatórios montados à mão por pipelines em Python e pandas, com validação dos dados.",
        "Comecei, a pedido da empresa, o sistema interno que depois virou o meu trabalho principal.",
      ],
    },
    {
      period: "Jan/2024 - Mai/2025",
      startDate: "2024-01-01",
      endDate: "2025-05-09",
      title: "Estagiário - Equipe de Dados",
      company: "Ministério da Gestão e da Inovação (MGI)",
      logos: ["alice", "credenciamento-pncp", "documentacao-api"],
      bullets: [
        "Mostrei que só 116 de 624 unidades de compra que publicam no PNCP estavam com o cadastro atualizado, e priorizei a correção por estado.",
        "Implementei em Python e Airflow a carga incremental dos dados do Alice, o robô de auditoria da CGU, e operei o Airflow em produção.",
        "Desenvolvi, com a equipe, um modelo que prevê a resposta aos pedidos de credenciamento no PNCP. Ele rejeita sozinho e deixa os prováveis aceites para uma pessoa: no teste com 1.496 pedidos reais, só 121 iriam para análise humana (92% a menos), com 98% das rejeições certas. Não foi para produção.",
        "Documentei a API do Compras.gov.br com Postman, em manual técnico e manual do usuário.",
      ],
    },
  ];

  const courses = [
    "Banco de Dados e SQL - Udemy",
    "Git e GitHub - Curso Em Vídeo",
    "Python - Mundo 1, 2 e 3 - Curso Em Vídeo",
    "JavaScript - Curso Em Vídeo",
    "Análise de Dados - Hashtag Treinamentos",
  ];

  return (
    <section id="resume" className="py-24 bg-card/50">
      <div className="container mx-auto">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="section-title">Currículo</span>
            <h2 className="heading-md">
              Educação & <span className="text-gradient">Experiência</span>
            </h2>
          </div>
        </ScrollReveal>

        {/* Education + Courses row */}
        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          <ScrollReveal variant="fade-right" delay={100}>
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">Educação</h3>
              </div>

              <div className="space-y-6">
                {education.map((item, i) => (
                  <div
                    key={i}
                    className="relative pl-8 border-l-2 border-border hover:border-primary transition-colors"
                  >
                    <div className="absolute left-0 top-0 w-3 h-3 -translate-x-[7px] rounded-full bg-primary" />
                    <span className="text-sm text-primary font-mono">
                      {item.period} {calculateDuration(item.startDate, item.endDate)}
                    </span>
                    <h4 className="text-lg font-semibold mt-1">{item.title}</h4>
                    <p className="text-muted-foreground text-sm">{item.institution}</p>
                    <p className="text-muted-foreground mt-2">{item.description}</p>
                  </div>
                ))}
              </div>

              {/* Graduation photos */}
              <GraduationGallery />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-left" delay={200}>
            <div>
              <h4 className="text-lg font-semibold mb-4">Cursos Complementares</h4>
              <div className="flex flex-wrap gap-2">
                {courses.map((course, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 text-sm bg-secondary border border-border rounded-full text-muted-foreground hover:border-primary/50 transition-colors"
                  >
                    {course}
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Experience full-width */}
        <ScrollReveal variant="fade-up" delay={100}>
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold">Experiência</h3>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {experience.map((item, i) => (
                <ExperienceCard key={i} item={item} calculateDuration={calculateDuration} />
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ResumeSection;
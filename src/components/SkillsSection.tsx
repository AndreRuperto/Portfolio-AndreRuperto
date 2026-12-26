import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import VerMaisNoCelular from "./VerMaisNoCelular";
import airflowIcon from "@/assets/icons/airflow.svg";
import powerbiIcon from "@/assets/icons/powerbi.svg";
import sqlIcon from "@/assets/icons/sql.svg";
import fabricIcon from "@/assets/icons/fabric.svg";
import arvoresIcon from "@/assets/icons/arvores.svg";
import sqlalchemyIcon from "@/assets/icons/sqlalchemy.svg";
import pytestIcon from "@/assets/icons/pytest.svg";
import railwayIcon from "@/assets/icons/railway.svg";
import pandasIcon from "@/assets/icons/pandas.svg";
import databricksIcon from "@/assets/icons/databricks.svg";
import openapiIcon from "@/assets/icons/openapiinitiative.svg";
import playwrightIcon from "@/assets/icons/playwright.svg";
import reactQueryIcon from "@/assets/icons/reactquery.svg";
import expoIcon from "@/assets/icons/expo.svg";
import pwaIcon from "@/assets/icons/pwa.svg";
import shadcnIcon from "@/assets/icons/shadcnui.svg";

// Mesma lista do currículo (repositório curriculo, versoes.md), na ordem da versão Full Stack, que é a principal:
// back-end e front-end primeiro, dados depois.
// Item sem ícone aparece só com o nome; nada aqui que não esteja no currículo ou num projeto do portfólio.

interface Skill {
  name: string;
  /** Nome no skillicons.dev ou um arquivo importado (começa com / ou data:). */
  icon?: string;
}

interface Grupo {
  titulo: string;
  resumo: string;
  itens: Skill[];
}

const GRUPOS: Grupo[] = [
  {
    titulo: "Back-end",
    resumo: "APIs e serviços em produção",
    itens: [
      { name: "Python", icon: "py" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "SQLAlchemy + Alembic", icon: sqlalchemyIcon },
      { name: "Node.js + Express", icon: "nodejs" },
      { name: "WebSocket (Colyseus)" },
      { name: "Docker", icon: "docker" },
      { name: "APIs REST", icon: openapiIcon },
    ],
  },
  {
    titulo: "Front-end",
    resumo: "Interfaces dos sistemas",
    itens: [
      { name: "TypeScript", icon: "ts" },
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "TanStack Query", icon: reactQueryIcon },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "shadcn/ui", icon: shadcnIcon },
      { name: "Vite", icon: "vite" },
      { name: "PWA", icon: pwaIcon },
      { name: "React Native (Expo)", icon: expoIcon },
    ],
  },
  {
    titulo: "Bancos de dados",
    resumo: "Modelagem e desempenho",
    itens: [
      { name: "PostgreSQL (views materializadas)", icon: "postgres" },
      { name: "MySQL", icon: "mysql" },
      { name: "SQLite", icon: "sqlite" },
    ],
  },
  {
    titulo: "Qualidade e entrega",
    resumo: "Testes, CI e deploy",
    itens: [
      { name: "pytest", icon: pytestIcon },
      { name: "Jest, Vitest", icon: "jest" },
      { name: "GitHub Actions", icon: "githubactions" },
      { name: "Git", icon: "git" },
      { name: "Railway", icon: railwayIcon },
    ],
  },
  {
    titulo: "Engenharia de dados",
    resumo: "Ingestão, orquestração e qualidade",
    itens: [
      { name: "SQL", icon: sqlIcon },
      { name: "Apache Airflow", icon: airflowIcon },
      { name: "pandas", icon: pandasIcon },
      { name: "Celery + Redis", icon: "redis" },
      { name: "Databricks (Spark)", icon: databricksIcon },
      { name: "Web scraping (Playwright)", icon: playwrightIcon },
    ],
  },
  {
    titulo: "BI e Machine Learning",
    resumo: "Análise e modelos",
    itens: [
      { name: "Power BI (DAX, Embedded)", icon: powerbiIcon },
      { name: "Microsoft Fabric", icon: fabricIcon },
      { name: "scikit-learn", icon: "sklearn" },
      { name: "XGBoost, LightGBM, SHAP", icon: arvoresIcon },
    ],
  },
];

const urlDoIcone = (icon: string) =>
  icon.startsWith("/") || icon.startsWith("data:") || icon.includes(".") ? icon : `https://skillicons.dev/icons?i=${icon}`;

// No celular, a home mostra os dois primeiros grupos (back-end e front-end, o foco da vaga); o resto abre no botão.
const GRUPOS_NO_CELULAR = 2;

const SkillsSection = () => {
  const [todos, setTodos] = useState(false);
  return (
  <section id="skills" className="py-24">
    <div className="container mx-auto">
      <ScrollReveal>
        <div className="text-center mb-16">
          <span className="section-title">Habilidades</span>
          <h2 className="heading-md">
            O que eu uso <span className="text-gradient">no dia a dia</span>
          </h2>
        </div>
      </ScrollReveal>

      <div id="grupos-de-habilidades" className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {GRUPOS.map((grupo, i) => (
          <ScrollReveal key={grupo.titulo} delay={(i % 3) * 100}
            className={i < GRUPOS_NO_CELULAR ? "" : todos ? "" : "hidden md:block"}>
            <div className="h-full rounded-2xl bg-card border border-border p-5">
              <h3 className="text-lg font-semibold">{grupo.titulo}</h3>
              <p className="text-sm text-muted-foreground mb-4">{grupo.resumo}</p>
              <ul className="flex flex-wrap gap-2">
                {grupo.itens.map((skill) => (
                  <li
                    key={skill.name}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm font-medium"
                  >
                    {skill.icon && (
                      <img src={urlDoIcone(skill.icon)} alt="" width={20} height={20} loading="lazy" className="w-5 h-5" />
                    )}
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        ))}
      </div>
      <VerMaisNoCelular
        aberto={todos}
        alternar={() => setTodos(t => !t)}
        controla="grupos-de-habilidades"
        abrir={`Ver os outros ${GRUPOS.length - GRUPOS_NO_CELULAR} grupos de habilidades`}
        fechar="Mostrar só back-end e front-end"
      />
    </div>
  </section>
  );
};

export default SkillsSection;

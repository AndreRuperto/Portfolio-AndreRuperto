// AboutSection.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Eye, User } from "lucide-react";
import memojiJoia from "@/assets/images/memoji-joia.webp";
import fotoProfissional from "@/assets/images/foto-profissional.jpeg";
import ScrollReveal from "./ScrollReveal";

const AboutSection = () => {
  const [showRealPhoto, setShowRealPhoto] = useState(false);

  return (
    <section id="about" className="py-12 md:py-20 lg:py-24 relative">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center">
          {/* Image */}
          <ScrollReveal variant="fade-right" delay={200} className="order-2 lg:order-1">
            <div className="relative flex justify-center">
              <div className="relative">
                {/* Background decoration */}

                {/* Main image */}
                <div className="relative bg-card rounded-3xl p-4 sm:p-6 md:p-8 border border-border transition-all duration-500">
                  <img
                    src={showRealPhoto ? fotoProfissional : memojiJoia}
                    alt="André Ruperto"
                    className={`mx-auto transition-all duration-500 ${
                      showRealPhoto
                        ? 'w-full max-w-md h-auto object-cover rounded-2xl'
                        : 'w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 object-contain animate-float'
                    }`}
                  />

                  {/* Toggle button */}
                  <button
                    onClick={() => setShowRealPhoto(!showRealPhoto)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors"
                    aria-label={showRealPhoto ? "Ver memoji" : "Ver foto real"}
                  >
                    {showRealPhoto ? (
                      <User className="w-5 h-5 text-primary" />
                    ) : (
                      <Eye className="w-5 h-5 text-primary" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Content */}
          <ScrollReveal variant="fade-left" className="order-1 lg:order-2">
          <div className="space-y-4 md:space-y-6">
            <span className="section-title">Sobre mim</span>
            
            <h2 className="heading-md">
              Do banco de dados à tela,{" "}
              <span className="text-gradient">em produção</span>
            </h2>

            <div className="space-y-4 text-muted-foreground text-justify">
              <p>
                Sou o André, <strong className="text-foreground">desenvolvedor Full Stack</strong> formado em
                <strong className="text-foreground"> Ciência da Computação</strong> pelo Centro Universitário UDF, com
                CR 9,39 e láurea acadêmica.
              </p>

              <p>
                Na <strong className="text-foreground">Resende Mori Hutchison</strong>, fui de Analista de Dados Júnior a
                Desenvolvedor Full Stack Júnior e construí o <strong className="text-foreground">sistema interno</strong> do
                escritório, do banco à tela: React e TypeScript no front, Node.js, Express e PostgreSQL no back-end, e
                mais de 30 DAGs de Airflow trazendo os dados do sistema antigo. Fui o único desenvolvedor até março de 2026.
              </p>

              <p>
                No trabalho, o back-end foi em Node.js. Em <strong className="text-foreground">Python</strong>, construí e
                mantenho no ar o Clareza no Voto, de código aberto (FastAPI, PostgreSQL e Celery), e o Agregador de Vagas
                (FastAPI e PostgreSQL, com o agendador na própria API).
              </p>

              <p>
                A base em dados, do Ministério da Gestão (MGI) às views materializadas dos indicadores, é o que eu trago a
                mais: sistemas que medem o próprio resultado.
              </p>
            </div>

            {/* CTA Button */}
            <div className="pt-4">
              <Button variant="hero" size="lg" asChild>
                <a href="#contact" className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  Falar comigo
                </a>
              </Button>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
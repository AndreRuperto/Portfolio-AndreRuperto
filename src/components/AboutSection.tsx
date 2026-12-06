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
      <div className="container mx-auto px-4">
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
              Do dado bruto ao{" "}
              <span className="text-gradient">sistema em produção</span>
            </h2>

            <div className="space-y-4 text-muted-foreground text-justify">
              <p>
                Sou o André, formado em <strong className="text-foreground">Ciência da Computação</strong> pelo
                Centro Universitário UDF, com foco em <strong className="text-foreground">Ciência de Dados</strong> e
                <strong className="text-foreground"> Automatização de Processos</strong>.
              </p>

              <p>
                Atuei como <strong className="text-foreground">Analista de Dados Júnior</strong> e
                <strong className="text-foreground"> Desenvolvedor</strong> na
                <strong className="text-foreground"> Resende Mori Hutchison</strong>, trabalhando com análise de dados,
                automação de processos e dashboards. Também fui responsável pelo desenvolvimento completo do
                <strong className="text-foreground"> sistema interno</strong> do escritório, do backend ao frontend.
              </p>

              <p>
                Hoje sigo nessa linha: pipelines e APIs em Python, bancos SQL bem modelados e sistemas
                que vão para produção com testes e deploy.
              </p>

              <p>
                Gosto de resolver problemas com dados, seja com <strong className="text-foreground">Machine Learning</strong>,
                automação ou uma boa análise — e de construir as ferramentas que tornam isso possível.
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
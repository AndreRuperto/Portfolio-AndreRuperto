import { useState, useRef, useEffect } from "react";
import { Github, Linkedin, Mail, Instagram, Download, Play, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import introVideo from "@/assets/videos/intro-video.mp4";
import memojiJoia from "@/assets/images/memoji-joia.webp";
import introPoster from "@/assets/images/intro-poster.webp";


const HeroSection = () => {
  const [hasPlayed, setHasPlayed] = useState(false);
  const [showPlayButton, setShowPlayButton] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const currentRef = sectionRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            setShowPlayButton(true);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [hasPlayed]);

  const handlePlayClick = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setShowPlayButton(false);
      setHasPlayed(false);
    }
  };

  const handleVideoEnded = () => {
    setHasPlayed(true);
  };

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28 pb-12 md:pt-32 md:pb-20">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4ff00' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8 text-center lg:text-left">
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full"
              style={{ background: "var(--cor-estado-disponivel-fundo)", color: "var(--cor-estado-disponivel-texto)" }}
            >
              <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ background: "currentColor" }} />
              <span className="text-sm font-semibold">Disponível para começar · Brasília ou remoto</span>
            </div>

            {/* Name */}
            <div className="space-y-4">
              <h1 className="heading-lg">André Ruperto</h1>
              <p className="text-xl md:text-2xl lg:text-3xl font-semibold tracking-tight text-foreground">
                Desenvolvedor <span className="text-gradient">Full Stack</span> · Python, React e dados
              </p>
            </div>

            {/* Description */}
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
              Sistemas web completos em produção: o sistema interno usado por 100 pessoas na Resende Mori Hutchison,
              com ~50 DAGs de Airflow, e dois sistemas em Python no ar. Antes, dados no Ministério da Gestão (MGI).
            </p>

            {/* Buttons */}
            <div className="space-y-3 md:space-y-4">
              <div className="flex flex-wrap gap-3 md:gap-4 justify-center lg:justify-start">
                <Button variant="hero" size="lg" className="flex-1 sm:flex-none" asChild>
                  <a href="#projects">
                    <ArrowDown className="w-4 h-4" />
                    Ver projetos
                  </a>
                </Button>
              </div>
              {/* Um currículo principal (Full Stack); a versão de dados fica num link discreto, para o topo não
                  parecer indeciso entre duas vagas. */}
              <div className="flex flex-col items-center gap-2 lg:items-start">
                <Button variant="heroOutline" size="lg" className="w-full sm:w-auto" asChild>
                  <a href="/curriculo/Andre-Ruperto-Full-Stack.pdf" download="Curriculo - Andre Ruperto - Full Stack.pdf">
                    <Download className="w-4 h-4" />
                    Baixar currículo
                  </a>
                </Button>
                <a href="/curriculo/Andre-Ruperto-Engenharia-de-Dados.pdf" download="Curriculo - Andre Ruperto - Engenharia de Dados.pdf"
                  className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors">
                  Versão para vagas de Engenharia de Dados
                </a>
              </div>
            </div>

            {/* Social links */}
            <div className="flex gap-4 justify-center lg:justify-start">
              <a
                href="https://github.com/AndreRuperto"
                aria-label="GitHub"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full bg-secondary border border-border hover:border-primary/50 hover:bg-secondary/80 transition-all duration-300"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com/in/andrerup"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full bg-secondary border border-border hover:border-primary/50 hover:bg-secondary/80 transition-all duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com/andreruperto.dev"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full bg-secondary border border-border hover:border-primary/50 hover:bg-secondary/80 transition-all duration-300"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="mailto:contato@andreruperto.dev"
                aria-label="E-mail: contato@andreruperto.dev"
                className="p-3 rounded-full bg-secondary border border-border hover:border-primary/50 hover:bg-secondary/80 transition-all duration-300"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Right content - Video/Image */}
          <div className="relative flex justify-center lg:justify-end animate-fade-in-right" style={{ animationDelay: "0.3s" }}>
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-[400px] md:h-[400px] lg:w-[500px] lg:h-[500px]">
              {/* Glow effect */}
              
              {/* Video/Image container */}
              <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-primary/30">
                {!hasPlayed ? (
                  <>
                    {/* preload="none": os 3,5 MB do vídeo só baixam quando a pessoa aperta o play; até lá aparece
                        o primeiro quadro (poster, ~7 KB). */}
                    <video
                      ref={videoRef}
                      playsInline
                      preload="none"
                      poster={introPoster}
                      onEnded={handleVideoEnded}
                      className="w-full h-full object-cover"
                    >
                      <source src={introVideo} type="video/mp4" />
                    </video>
                    
                    {showPlayButton && (
                      <button
                        onClick={handlePlayClick}
                        aria-label="Assistir ao vídeo de apresentação"
                        className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                      >
                        <div className="w-20 h-20 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-all hover:scale-110">
                          <Play className="w-10 h-10 text-background ml-1" fill="currentColor" />
                        </div>
                      </button>
                    )}
                  </>
                ) : (
                  <img 
                    src={memojiJoia} 
                    alt="André Ruperto" 
                    className="w-full h-full object-cover" 
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
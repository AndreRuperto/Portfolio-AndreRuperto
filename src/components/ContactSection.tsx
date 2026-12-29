// ContactSection.tsx
import { useState } from "react";
import { Mail, Send, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import memojiThinking from "@/assets/images/memoji-thinking.webp";
import { registrarClique } from "@/lib/visitas";
import ScrollReveal from "./ScrollReveal";

/** Quem lê a página: recrutador (home) ou cliente que quer um site (/servicos). */
type Publico = "vaga" | "servicos";

const TEXTOS: Record<Publico, { apresentacao: string; exemploDeAssunto: string; exemploDeMensagem: string }> = {
  vaga: {
    apresentacao:
      "Procuro vaga de desenvolvedor Full Stack júnior, com back-end em Python ou Node.js. Inglês: leitura técnica avançada, escrita intermediária e conversação básica. Mande uma mensagem ou escreva para contato@andreruperto.dev que eu respondo.",
    exemploDeAssunto: "Sobre o que você quer falar",
    exemploDeMensagem: "Escreva sua mensagem",
  },
  servicos: {
    apresentacao:
      "Conte o que o site precisa fazer, para quando você precisa dele e, se tiver, mande links de sites que servem de referência. Use o formulário ou escreva para contato@andreruperto.dev que eu respondo.",
    exemploDeAssunto: "Ex.: site para o meu negócio",
    exemploDeMensagem: "O que o site precisa fazer, o prazo e as referências",
  },
};

const ContactSection = ({ publico = "vaga" }: { publico?: Publico }) => {
  const textos = TEXTOS[publico];
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    confirmar_site: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // O aviso de sucesso some quando a pessoa começa outra mensagem; o de erro fica até a próxima tentativa.
    if (submitStatus === 'success') setSubmitStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          confirmar_site: formData.confirmar_site,
        }),
      });

      if (response.ok) {
        setSubmitStatus('success');
        registrarClique("contato-enviado");
        setFormData({ name: "", email: "", subject: "", message: "", confirmar_site: "" });
      } else {
        throw new Error('Erro ao enviar mensagem');
      }
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-card/50">
      <div className="container mx-auto">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="section-title">Contato</span>
            <h2 className="heading-md">
              Vamos <span className="text-gradient">conversar?</span>
            </h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              {textos.apresentacao}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          {/* Form */}
          <ScrollReveal variant="fade-right" delay={100}>
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary/50 transition-colors"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary/50 transition-colors"
                  placeholder="seu@email.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2">
                  Assunto
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary/50 transition-colors"
                  placeholder={textos.exemploDeAssunto}
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Mensagem
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary/50 transition-colors resize-none"
                  placeholder={textos.exemploDeMensagem}
                />
              </div>

              {/* Campo isca: fora da tela, do Tab e do leitor de tela. Só robô preenche, e a API descarta (backend/src/contato.js). */}
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="confirmar_site">Deixe este campo vazio</label>
                <input
                  type="text"
                  id="confirmar_site"
                  name="confirmar_site"
                  value={formData.confirmar_site}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar mensagem
                  </>
                )}
              </Button>

              {/* Avisos: as regiões ficam sempre no DOM para o leitor de tela anunciar quando o texto aparece. */}
              <div role="status" aria-live="polite">
                {submitStatus === 'success' && (
                  <div className="flex items-center gap-2 p-4 rounded-xl bg-success/10 border border-success/30 text-success">
                    <CheckCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Mensagem enviada. Recebi seu contato e respondo por e-mail.</span>
                  </div>
                )}
              </div>

              <div role="alert">
                {submitStatus === 'error' && (
                  <div className="flex items-center gap-2 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger">
                    <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>A mensagem não foi enviada. Tente de novo ou escreva para contato@andreruperto.dev.</span>
                  </div>
                )}
              </div>
            </form>

          </div>
          </ScrollReveal>

          {/* Image + direct contact */}
          <ScrollReveal variant="fade-left" delay={300}>
          <div className="flex justify-center lg:justify-end">
          <div className="flex flex-col gap-4 w-fit">
            <div className="relative">
              <div className="relative bg-card rounded-3xl p-8 border border-border">
                <img
                  src={memojiThinking}
                  alt="Contato"
                  className="w-64 h-64 md:w-80 md:h-80 object-contain mx-auto animate-float"
                />
              </div>
            </div>

            {/* Direct contact */}
            <div className="relative w-full p-6 rounded-3xl bg-secondary border border-border flex justify-center">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm">Email direto</p>
                  <a
                    href="mailto:contato@andreruperto.dev"
                    className="inline-flex min-h-6 items-center text-foreground hover:text-primary transition-colors"
                  >
                    contato@andreruperto.dev
                  </a>
                </div>
              </div>
            </div>
          </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Início", href: "/#" },
  { label: "Projetos", href: "/#projects" },
  { label: "Experiência", href: "/#resume" },
  { label: "Habilidades", href: "/#skills" },
  { label: "Sobre", href: "/#about" },
  { label: "Contato", href: "/#contact" },
];

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Esc fecha o menu do celular.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setIsMobileMenuOpen(false);
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] ${
        isMobileMenuOpen
          ? // Sem transição ao abrir: o fundo fica opaco já no primeiro quadro (antes o hero aparecia atrás por 300 ms)
            "bg-background border-b border-border py-4"
          : `transition-all duration-300 ${isScrolled ? "glass py-3" : "py-4 md:py-6"}`
      }`}
    >
      <div className="container mx-auto">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="text-2xl font-bold tracking-tighter text-foreground">
            André<span className="text-primary">.</span>
          </a>

          {/* Desktop nav */}
          <nav aria-label="Principal" className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-primary after:transition-all hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden lg:block">
            <Button variant="heroOutline" size="sm" asChild>
              <a href="/#contact">Falar comigo</a>
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 hover:bg-secondary rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Fechar o menu" : "Abrir o menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="menu-celular"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <nav id="menu-celular" aria-label="Menu" className="lg:hidden bg-background mt-4 pb-2 border-t border-border pt-4 max-h-[calc(100dvh-5rem)] overflow-y-auto">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="min-h-11 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <Button variant="heroOutline" size="sm" className="mt-2" asChild>
                <a href="/#contact" onClick={() => setIsMobileMenuOpen(false)}>Falar comigo</a>
              </Button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;

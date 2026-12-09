// Peças comuns das páginas de estudo de caso: a seção com o título na coluna da esquerda.

// Em telas largas o título fica numa coluna à esquerda e o conteúdo ao lado: o texto mantém a largura de leitura
// (max-w-3xl) e as grades não ficam com a página inteira, o que deixava um vazio grande à direita dos parágrafos.
export const Secao = ({ titulo, id, children }: { titulo: string; id?: string; children: React.ReactNode }) => (
  <section id={id} className="container mx-auto scroll-mt-20 py-10 md:py-14 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
    <h2 className="heading-md mb-6 lg:mb-0 lg:text-2xl lg:[text-wrap:balance] lg:sticky lg:top-24 lg:self-start">{titulo}</h2>
    <div className="min-w-0">{children}</div>
  </section>
);

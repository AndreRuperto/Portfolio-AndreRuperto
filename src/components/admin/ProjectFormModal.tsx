import { useState } from "react";
import { X, Plus, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectLink { url: string; label: string; }
interface ProjectFormData {
  title: string;
  description: string;
  tags: string[];
  links: ProjectLink[];
  github: string;
  siteUrl: string;
  testimonialAuthor: string;
  testimonialRole: string;
  testimonialText: string;
  testimonialRating: number | null;
  testimonialPhoto: string;
  /** Endereço do projeto no site (liga o card ao estudo de caso, à logo e ao papel). Vazio = sem slug. */
  slug: string;
  /** Grupo em "Outros projetos". Vazio = sem grupo. */
  grupo: Grupo | "";
  /** Linha de resultado mostrada no card em destaque. */
  resultado: string;
}

export type Grupo = "trabalho" | "clientes" | "pessoais";
const GRUPOS: { valor: Grupo; nome: string }[] = [
  { valor: "trabalho", nome: "No trabalho" },
  { valor: "clientes", nome: "Para clientes" },
  { valor: "pessoais", nome: "Pessoais" },
];

/** A mesma regra da API (backend/src/validacaoProjeto.js). */
const SLUG_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

interface Props {
  initial?: Partial<ProjectFormData> & { id?: number };
  onSave: (data: ProjectFormData) => void;
  onClose: () => void;
  /** Erro devolvido pela API ao salvar (ex.: slug repetido). O formulário continua aberto. */
  erro?: string | null;
}

const EMPTY: ProjectFormData = {
  title: "", description: "", tags: [], links: [], github: "", siteUrl: "",
  testimonialAuthor: "", testimonialRole: "", testimonialText: "", testimonialRating: null,
  testimonialPhoto: "", slug: "", grupo: "", resultado: "",
};

const CAMPO = "w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none";

const ProjectFormModal = ({ initial, onSave, onClose, erro }: Props) => {
  const [form, setForm] = useState<ProjectFormData>({ ...EMPTY, ...initial });
  const [tagInput, setTagInput] = useState("");
  const slug = form.slug.trim();
  const slugInvalido = slug !== "" && !SLUG_VALIDO.test(slug);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      setForm(f => ({ ...f, tags: [...f.tags, t] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) =>
    setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));

  const addLink = () =>
    setForm(f => ({ ...f, links: [...f.links, { url: "", label: "" }] }));

  const updateLink = (i: number, field: keyof ProjectLink, value: string) =>
    setForm(f => {
      const links = [...f.links];
      links[i] = { ...links[i], [field]: value };
      return { ...f, links };
    });

  const removeLink = (i: number) =>
    setForm(f => ({ ...f, links: f.links.filter((_, idx) => idx !== i) }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">{initial?.id ? "Editar Projeto" : "Novo Projeto"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-1">Título</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Descrição</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3} className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none resize-none" />
          </div>

          {/* Site URL */}
          <div>
            <label className="block text-sm font-medium mb-1">URL do site <span className="text-muted-foreground text-xs">(vira o link "Ver site"; a imagem vem pelo botão da lista ou pelo MCP)</span></label>
            <input value={form.siteUrl} onChange={e => setForm(f => ({ ...f, siteUrl: e.target.value }))}
              placeholder="https://exemplo.com"
              className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none" />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium mb-1">Tags</label>
            <div className="flex gap-2 flex-wrap mb-2">
              {form.tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 border border-primary/20 rounded-full text-primary">
                  {tag}
                  <button onClick={() => removeTag(tag)}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())}
                placeholder="Ex: React — pressione Enter"
                className="flex-1 px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
              <button onClick={addTag} className="px-3 py-2 rounded-xl bg-secondary border border-border hover:border-primary/50 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Links */}
          <div>
            <label className="block text-sm font-medium mb-1">Links</label>
            <div className="space-y-2">
              {form.links.map((link, i) => (
                <div key={i} className="flex gap-2">
                  <input value={link.label} onChange={e => updateLink(i, "label", e.target.value)}
                    placeholder="Label (ex: Ver site)"
                    className="w-32 px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
                  <input value={link.url} onChange={e => updateLink(i, "url", e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
                  <button onClick={() => removeLink(i)} className="text-muted-foreground hover:text-danger transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button onClick={addLink} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                <Plus className="w-4 h-4" /> Adicionar link
              </button>
            </div>
          </div>

          {/* GitHub */}
          <div>
            <label className="block text-sm font-medium mb-1">GitHub <span className="text-muted-foreground text-xs">(opcional)</span></label>
            <input value={form.github} onChange={e => setForm(f => ({ ...f, github: e.target.value }))}
              placeholder="https://github.com/..."
              className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none" />
          </div>

          {/* Slug, grupo e resultado */}
          <div className="pt-4 border-t border-border space-y-4">
            <div>
              <label htmlFor="projeto-slug" className="block text-sm font-medium mb-1">Slug <span className="text-muted-foreground text-xs">(liga o card ao estudo de caso, à logo e ao papel)</span></label>
              <input id="projeto-slug" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                placeholder="ex: segundo-cerebro" autoCapitalize="none" spellCheck={false}
                aria-invalid={slugInvalido} aria-describedby={slugInvalido ? "projeto-slug-erro" : undefined}
                className={`${CAMPO} font-mono text-sm`} />
              {slugInvalido && (
                <p id="projeto-slug-erro" className="mt-1 text-xs text-danger">Use só letras minúsculas, números e hífen, sem espaço nem acento.</p>
              )}
            </div>
            <div>
              <label htmlFor="projeto-grupo" className="block text-sm font-medium mb-1">Grupo <span className="text-muted-foreground text-xs">(onde aparece em "Outros projetos")</span></label>
              <select id="projeto-grupo" value={form.grupo} onChange={e => setForm(f => ({ ...f, grupo: e.target.value as Grupo | "" }))} className={`${CAMPO} text-sm`}>
                <option value="">Sem grupo</option>
                {GRUPOS.map(g => <option key={g.valor} value={g.valor}>{g.nome}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="projeto-resultado" className="block text-sm font-medium mb-1">Resultado <span className="text-muted-foreground text-xs">(uma linha, mostrada no card em destaque)</span></label>
              <input id="projeto-resultado" value={form.resultado} onChange={e => setForm(f => ({ ...f, resultado: e.target.value }))}
                placeholder="O que mudou com o projeto, com número conferido" className={`${CAMPO} text-sm`} />
            </div>
          </div>

          {/* Testimonial */}
          <div className="pt-4 border-t border-border space-y-3">
            <label className="block text-sm font-medium">Depoimento do cliente <span className="text-muted-foreground text-xs">(opcional)</span></label>
            <textarea value={form.testimonialText} onChange={e => setForm(f => ({ ...f, testimonialText: e.target.value }))}
              rows={3} placeholder="O que o cliente disse sobre o trabalho"
              className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none resize-none text-sm" />
            <div className="flex gap-2">
              <input value={form.testimonialAuthor} onChange={e => setForm(f => ({ ...f, testimonialAuthor: e.target.value }))}
                placeholder="Nome do cliente"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
              <input value={form.testimonialRole} onChange={e => setForm(f => ({ ...f, testimonialRole: e.target.value }))}
                placeholder="Cargo / empresa"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
            </div>
            <input value={form.testimonialPhoto} onChange={e => setForm(f => ({ ...f, testimonialPhoto: e.target.value }))}
              placeholder="Foto do cliente (ex: /testimonials/nome.webp)"
              className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary/50 focus:outline-none text-sm" />
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground mr-2">Nota</span>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" aria-label={`${n} estrelas`}
                  onClick={() => setForm(f => ({ ...f, testimonialRating: f.testimonialRating === n ? null : n }))}>
                  <Star className={`w-5 h-5 ${form.testimonialRating && n <= form.testimonialRating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {erro && (
          <p role="alert" className="mt-6 rounded-xl border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">{erro}</p>
        )}

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
          <Button variant="hero" className="flex-1" disabled={slugInvalido} onClick={() => onSave(form)}>Salvar</Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectFormModal;

import { Fragment, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DESTAQUES } from "@/lib/projetos";
import { Plus, Pencil, Trash2, GripVertical, LogOut, Loader2, ChartColumn, Image, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProjectFormModal, { type Grupo } from "@/components/admin/ProjectFormModal";

const API_URL = import.meta.env.VITE_API_URL || "/api";

interface ProjectLink { url: string; label: string; }
interface Project {
  id: number; title: string; description: string; tags: string[];
  image: string | null; links: ProjectLink[]; github: string | null; order: number;
  testimonialAuthor: string | null; testimonialRole: string | null;
  testimonialText: string | null; testimonialRating: number | null;
  testimonialPhoto: string | null;
  published: boolean;
  slug: string | null; grupo: Grupo | null; resultado: string | null;
}

interface ProjectFormData {
  title: string; description: string; tags: string[];
  links: ProjectLink[]; github: string; siteUrl: string;
  testimonialAuthor: string; testimonialRole: string;
  testimonialText: string; testimonialRating: number | null;
  testimonialPhoto: string;
  slug: string; grupo: Grupo | ""; resultado: string;
}

/** Mensagem para a tela a partir da resposta de erro da API ({ error, detalhes? }). */
async function mensagemDeErro(res: Response, acao: string): Promise<string> {
  const corpo = await res.json().catch(() => null);
  if (res.status === 409) return "Já existe um projeto com esse slug. Escolha outro ou deixe o campo vazio.";
  const detalhes = Array.isArray(corpo?.detalhes) ? `: ${corpo.detalhes.join("; ")}` : "";
  return corpo?.error ? `${corpo.error}${detalhes}` : `Erro ${res.status} ao ${acao}`;
}

function SortableProjectRow({
  project, onEdit, onDelete, onImagem, imagemLoading, onPublicar,
}: {
  project: Project;
  onEdit: () => void;
  onPublicar: () => void;
  onDelete: () => void;
  onImagem: (arquivo: File) => void;
  imagemLoading: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-4 p-4 bg-card border rounded-xl transition-shadow ${project.published ? "border-border" : "border-dashed border-muted-foreground/50"} ${isDragging ? "shadow-2xl opacity-80 z-50" : ""}`}
    >
      <button {...attributes} {...listeners} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing">
        <GripVertical className="w-5 h-5" />
      </button>

      {project.image ? (
        <img src={project.image} alt={project.title} className="w-16 h-10 object-cover rounded-lg border border-border flex-shrink-0" />
      ) : (
        <div className="w-16 h-10 bg-secondary rounded-lg border border-border flex items-center justify-center flex-shrink-0">
          <Image className="w-4 h-4 text-muted-foreground" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <p className={`font-semibold truncate ${project.published ? "" : "text-muted-foreground"}`}>{project.title}</p>
          {!project.published && (
            <span className="flex-shrink-0 inline-flex items-center gap-1 text-xs px-2 py-0.5 border border-dashed border-muted-foreground/60 text-muted-foreground rounded-full">
              <EyeOff className="w-3 h-3" aria-hidden="true" /> Rascunho
            </span>
          )}
        </div>
        <div className="flex gap-1 mt-1 flex-wrap">
          {project.tags.map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">{tag}</span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {/* A captura do site é feita no PC pelo MCP (mcp/); aqui dá para enviar uma imagem pronta. */}
        <label
          className={`p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors ${imagemLoading ? "opacity-50 pointer-events-none" : "cursor-pointer"}`}
          title="Enviar imagem do card">
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
            aria-label={`Enviar imagem: ${project.title}`} disabled={imagemLoading}
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onImagem(f); }} />
          {imagemLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Image className="w-4 h-4" />}
        </label>
        <button onClick={onPublicar}
          className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          title={project.published ? "Publicado: clique para esconder do site (rascunho)" : "Rascunho: clique para publicar no site"}
          aria-label={project.published ? `Esconder do site: ${project.title}` : `Publicar: ${project.title}`}>
          {project.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        <button onClick={onEdit} aria-label={`Editar: ${project.title}`} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
          <Pencil className="w-4 h-4" />
        </button>
        <button onClick={onDelete} className="p-2 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

const AdminProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; project?: Project }>({ open: false });
  const [imagemLoading, setImagemLoading] = useState<number | null>(null);
  const [erroAoSalvar, setErroAoSalvar] = useState<string | null>(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("admin_token");

  const sensors = useSensors(useSensor(PointerSensor));

  const authHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const fetchProjects = async () => {
    // /todos inclui os rascunhos, que o site não mostra.
    const res = await fetch(`${API_URL}/projects/todos`, { headers: authHeaders });
    if (res.status === 401) { navigate("/admin/login"); return; }
    const data = await res.json();
    setProjects(Array.isArray(data) ? data.sort((a: Project, b: Project) => a.order - b.order) : []);
    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = projects.findIndex(p => p.id === active.id);
    const newIndex = projects.findIndex(p => p.id === over.id);
    const reordered = arrayMove(projects, oldIndex, newIndex).map((p, i) => ({ ...p, order: i + 1 }));
    setProjects(reordered);

    await fetch(`${API_URL}/projects/reorder`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ items: reordered.map(p => ({ id: p.id, order: p.order })) }),
    });
  };

  const handleSave = async (form: ProjectFormData) => {
    const { siteUrl, ...projectData } = form;
    const isEdit = !!modal.project;
    const url = isEdit ? `${API_URL}/projects/${modal.project!.id}` : `${API_URL}/projects`;
    const method = isEdit ? "PUT" : "POST";

    const links = [...projectData.links.filter(l => l.url && l.label)];
    if (siteUrl && !links.some(l => l.url === siteUrl)) {
      links.unshift({ url: siteUrl, label: "Ver site" });
    }

    const body = {
      ...projectData,
      links,
      github: projectData.github || null,
      testimonialAuthor: projectData.testimonialAuthor.trim() || null,
      testimonialRole: projectData.testimonialRole.trim() || null,
      testimonialText: projectData.testimonialText.trim() || null,
      testimonialRating: projectData.testimonialRating,
      testimonialPhoto: projectData.testimonialPhoto.trim() || null,
      slug: projectData.slug.trim() || null,
      grupo: projectData.grupo || null,
      resultado: projectData.resultado.trim() || null,
      order: isEdit ? modal.project!.order : projects.length + 1,
    };

    // Antes, a resposta era ignorada: slug repetido (409) ou dado inválido (400) fechavam o formulário como se
    // tivesse salvado. Agora o erro aparece no próprio formulário, que continua aberto com o que foi digitado.
    setErroAoSalvar(null);
    let res: Response;
    try {
      res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(body) });
    } catch {
      setErroAoSalvar("Não deu para falar com o servidor. Nada foi salvo; tente de novo.");
      return;
    }
    if (res.status === 401) { navigate("/admin/login"); return; }
    if (!res.ok) { setErroAoSalvar(await mensagemDeErro(res, "salvar o projeto")); return; }

    setModal({ open: false });
    await fetchProjects();
  };

  const abrirModal = (project?: Project) => { setErroAoSalvar(null); setModal({ open: true, project }); };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este projeto?")) return;
    await fetch(`${API_URL}/projects/${id}`, { method: "DELETE", headers: authHeaders });
    setProjects(p => p.filter(pr => pr.id !== id));
  };

  const handlePublicar = async (project: Project) => {
    const res = await fetch(`${API_URL}/projects/${project.id}`, {
      method: "PUT", headers: authHeaders, body: JSON.stringify({ published: !project.published }),
    });
    if (!res.ok) alert((await res.json().catch(() => null))?.error ?? `Erro ${res.status} ao mudar a publicação`);
    await fetchProjects();
  };

  const handleImagem = async (project: Project, arquivo: File) => {
    setImagemLoading(project.id);
    try {
      const res = await fetch(`${API_URL}/projects/${project.id}/imagem`, {
        method: "PUT",
        headers: { "Content-Type": arquivo.type, Authorization: `Bearer ${token}` },
        body: arquivo,
      });
      if (!res.ok) alert((await res.json().catch(() => null))?.error ?? `Erro ${res.status} ao enviar a imagem`);
    } finally {
      setImagemLoading(null);
      await fetchProjects();
    }
  };

  // A divisória dos destaques conta só os publicados: rascunho não aparece na home.
  const inicioDosOutros = projects.findIndex((p, i) => p.published && projects.slice(0, i).filter(q => q.published).length === DESTAQUES);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Projetos</h1>
            <p className="text-muted-foreground text-sm mt-1">Arraste para reordenar. Os {DESTAQUES} primeiros ficam em destaque na home.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/admin/visitas")}>
              <ChartColumn className="w-4 h-4" /> Visitas
            </Button>
            <Button variant="hero" onClick={() => abrirModal()}>
              <Plus className="w-4 h-4" /> Novo Projeto
            </Button>
            <button onClick={handleLogout} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Carregando...</div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={projects.map(p => p.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {projects.map((project, i) => (
                  <Fragment key={project.id}>
                  {i === inicioDosOutros && (
                    <p className="pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground border-t border-border">
                      Abaixo daqui: "Outros projetos", recolhidos na home
                    </p>
                  )}
                  <SortableProjectRow
                    project={project}
                    onEdit={() => abrirModal(project)}
                    onDelete={() => handleDelete(project.id)}
                    onImagem={arquivo => handleImagem(project, arquivo)}
                    imagemLoading={imagemLoading === project.id}
                    onPublicar={() => handlePublicar(project)}
                  />
                  </Fragment>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        <div className="mt-8 text-center">
          <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-primary transition-colors">
            ← Voltar ao portfolio
          </button>
        </div>
      </div>

      {modal.open && (
        <ProjectFormModal
          initial={modal.project ? {
            id: modal.project.id,
            title: modal.project.title,
            description: modal.project.description,
            tags: modal.project.tags,
            links: modal.project.links,
            github: modal.project.github ?? "",
            siteUrl: "",
            testimonialAuthor: modal.project.testimonialAuthor ?? "",
            testimonialRole: modal.project.testimonialRole ?? "",
            testimonialText: modal.project.testimonialText ?? "",
            testimonialRating: modal.project.testimonialRating,
            testimonialPhoto: modal.project.testimonialPhoto ?? "",
            slug: modal.project.slug ?? "",
            grupo: modal.project.grupo ?? "",
            resultado: modal.project.resultado ?? "",
          } : undefined}
          erro={erroAoSalvar}
          onSave={handleSave}
          onClose={() => setModal({ open: false })}
        />
      )}
    </div>
  );
};

export default AdminProjects;

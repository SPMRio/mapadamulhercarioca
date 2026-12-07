import { useId, type CSSProperties } from "react";
import estilos from "./InfograficoCanva.module.css";
import paginas from "./infograficos-canva.json";
import graficos from "./infograficos-vetores.json";
import { paineisDaPagina } from "./infograficos-paineis";

type Texto = {
  t: string;
  s: number;
  c: string;
  w: number;
  h: number;
  k?: number;
  i?: boolean;
  u?: boolean;
  a?: "left" | "right" | "center" | "justify";
  link?: string;
};

type Camada = {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  o?: number;
  text?: Texto[];
  box?: { cor?: string; borda?: string; traco?: number; raio?: number };
  media?: { url: string; x: number; y: number; w: number; h: number; r?: number; cor?: string; fx?: boolean; fy?: boolean };
  svg?: { view: string; paths: { d: string; fill: string; stroke?: string; weight?: number; transform?: string }[] };
  vetor?: string;
};

type Pagina = {
  titulo: string;
  w: number;
  h: number;
  camadas: Camada[];
};

const artePorEixo = paginas as Record<string, Pagina[]>;
const vetoresPorCamada = graficos as Record<string, NonNullable<Camada["svg"]>>;
const escala = (px: number) => `calc(var(--arte-unidade) * ${px})`;

function TextoDaArte({ texto }: { texto: Texto[] }) {
  return <div className={estilos.texto} style={{ textAlign: texto[0].a }}>
    {texto.map((linha, i) => {
      const style: CSSProperties = {
        color: linha.c,
        fontSize: escala(linha.s),
        fontWeight: linha.w,
        lineHeight: linha.h,
        letterSpacing: linha.k ? `${linha.k}em` : undefined,
        fontStyle: linha.i ? "italic" : undefined,
        textDecoration: linha.u ? "underline" : undefined,
      };
      return linha.link
        ? <a key={i} style={style} href={linha.link} target="_blank" rel="noopener noreferrer">{linha.t}</a>
        : <span key={i} style={style}>{linha.t}</span>;
    })}
  </div>;
}

export default function InfograficoCanva({ eixo, titulo }: { eixo: string; titulo: string }) {
  const id = useId();
  const artes = artePorEixo[eixo];
  if (!artes) return null;

  return <div className={estilos.galeria}>
    <h3 className={estilos.titulo}>Infográfico | {titulo}</h3>
    {artes.map((arte, pagina) => (
      <section key={arte.titulo} aria-label={arte.titulo} className={estilos.pagina}>
        {paineisDaPagina(arte.titulo, arte.w, arte.h).map((painel, bloco) => (
          <div key={bloco} className={estilos.moldura} data-largo={painel.largo || undefined}>
            <div className={estilos.arte} style={{
              "--arte-unidade": `${100 / painel.w}cqw`,
              aspectRatio: `${painel.w} / ${painel.h}`,
            } as CSSProperties}>
              {arte.camadas.map((item, i) => {
                const alinhamento = item.text?.[0].a;
                const deslocamento = Math.min(item.w / 2, 16);
                const xTexto = item.x + (item.r || alinhamento === "center" ? item.w / 2
                  : alinhamento === "right" ? item.w - deslocamento : deslocamento);
                const yTexto = item.y + (item.r ? item.h / 2 : Math.min(item.h / 2, 8));
                const pertence = item.text
                  ? xTexto >= painel.x && xTexto < painel.x + painel.w &&
                    yTexto >= painel.y && yTexto < painel.y + painel.h
                  : item.x + item.w > painel.x && item.x < painel.x + painel.w &&
                    item.y + item.h > painel.y && item.y < painel.y + painel.h;
                if (!pertence) return null;
                const { box, text, media, svg } = item;
                const vetor = item.vetor ? vetoresPorCamada[item.vetor] : undefined;
                const desenho = svg ?? vetor;
                const filtro = `${id}-cor-${pagina}-${bloco}-${i}`;
                return <div key={i} className={estilos.camada} style={{
                  left: escala(item.x - painel.x), top: escala(item.y - painel.y), width: escala(item.w),
                  height: escala(item.h), opacity: item.o,
                  transform: item.r ? `rotate(${item.r}deg)` : undefined,
                  backgroundColor: box?.cor,
                  border: box?.traco ? `${escala(box.traco)} solid ${box.borda}` : undefined,
                  borderRadius: box?.raio ? escala(box.raio) : undefined,
                }} aria-hidden={text ? undefined : true}>
                  {text && <TextoDaArte texto={text} />}
                  {desenho && <svg viewBox={desenho.view} preserveAspectRatio="none" className={estilos.vetor} focusable="false">
                    {desenho.paths.map((p, j) => <path key={j} d={p.d} fill={p.fill}
                      stroke={p.stroke} strokeWidth={p.weight} transform={p.transform} />)}
                  </svg>}
                  {media && <div className={estilos.recorte}>
                    {media.cor && <svg width="0" height="0" className={estilos.definicoes} aria-hidden="true">
                      <defs><filter id={filtro} colorInterpolationFilters="sRGB">
                        <feFlood floodColor={media.cor} />
                        <feComposite in2="SourceAlpha" operator="in" />
                      </filter></defs>
                    </svg>}
                    <div className={estilos.figura} style={{
                      left: escala(media.x), top: escala(media.y), width: escala(media.w), height: escala(media.h),
                      transform: `rotate(${media.r ?? 0}deg) scale(${media.fx ? -1 : 1}, ${media.fy ? -1 : 1})`,
                      backgroundImage: `url("${media.url}")`,
                      filter: media.cor ? `url("#${filtro}")` : undefined,
                    }} />
                  </div>}
                </div>;
              })}
            </div>
          </div>
        ))}
      </section>
    ))}
  </div>;
}

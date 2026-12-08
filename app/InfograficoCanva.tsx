import { useId, type CSSProperties } from "react";
import estilos from "./InfograficoCanva.module.css";
import paginas from "./infograficos-canva.json";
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
};

type Pagina = {
  titulo: string;
  w: number;
  h: number;
  camadas: Camada[];
};

const artePorEixo = paginas as Record<string, Pagina[]>;
const escala = (px: number) => `calc(var(--arte-unidade) * ${px})`;

function TextoDaArte({ texto }: { texto: Texto[] }) {
  const temFonte = texto.some(t => /\bfontes?\s*:/i.test(t.t));
  return <div className={estilos.texto} style={{ textAlign: texto[0].a }}>
    {texto.map((linha, i) => {
      const style: CSSProperties = {
        color: linha.c,
        fontSize: escala(linha.s),
        fontWeight: temFonte ? 400 : linha.w,
        lineHeight: Math.min(linha.h || 1.15, 1.25),
        letterSpacing: linha.k ? `${linha.k}em` : undefined,
        fontStyle: linha.i ? "italic" : undefined,
        textDecoration: linha.u ? "underline" : undefined,
      };
      const conteudo = temFonte
        ? linha.t.split(/(\bfontes?)(?=\s*:)/gi).map((parte, j) =>
            j % 2 === 1 ? <span key={j} style={{ fontWeight: 700 }}>{parte}</span> : parte)
        : linha.t;
      return linha.link
        ? <a key={i} style={style} href={linha.link} target="_blank" rel="noopener noreferrer">{conteudo}</a>
        : <span key={i} style={style}>{conteudo}</span>;
    })}
  </div>;
}

export default function InfograficoCanva({ eixo, titulo }: { eixo: string; titulo: string }) {
  const id = useId();
  const artes = artePorEixo[eixo];
  if (!artes) return null;

  return <div className={estilos.galeria}>
    <h3 className={estilos.titulo}>Infográfico | {titulo}</h3>
    {artes.map((arte, pagina) => {
      const paineis = paineisDaPagina(arte.titulo, arte.w, arte.h);
      if (!paineis.length) return null;
      // Uma única escala mantém o encaixe original dos quadros no desktop.
      const x = Math.min(...paineis.map(p => p.x));
      const y = Math.min(...paineis.map(p => p.y));
      const direita = Math.max(...paineis.map(p => p.x + p.w));
      const base = Math.max(...paineis.map(p => p.y + p.h));
      const mosaico = { x, y, w: direita - x, h: base - y, largo: true };
      const vistas = [{ nome: "mosaico", paineis: [mosaico] }, { nome: "blocos", paineis }];
      return <section key={arte.titulo} aria-label={arte.titulo} className={estilos.pagina}>
        {vistas.map(vista => <div key={vista.nome} className={vista.nome === "mosaico" ? estilos.mosaico : estilos.blocos}>
        {vista.paineis.map((painel, bloco) => (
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
                const filtro = `${id}-cor-${pagina}-${vista.nome}-${bloco}-${i}`;
                return <div key={i} className={estilos.camada} style={{
                  left: escala(item.x - painel.x), top: escala(item.y - painel.y), width: escala(item.w),
                  height: escala(item.h), opacity: item.o,
                  transform: item.r ? `rotate(${item.r}deg)` : undefined,
                  backgroundColor: box?.cor,
                  border: box?.traco ? `${escala(box.traco)} solid ${box.borda}` : undefined,
                  borderRadius: box?.raio ? escala(box.raio) : undefined,
                }} aria-hidden={text ? undefined : true}>
                  {text && <TextoDaArte texto={text} />}
                  {svg && <svg viewBox={svg.view} preserveAspectRatio="none" className={estilos.vetor} focusable="false">
                    {svg.paths.map((p, j) => <path key={j} d={p.d} fill={p.fill}
                      stroke={p.stroke} strokeWidth={p.weight} transform={p.transform} />)}
                  </svg>}
                  {media && /\/01-(82|85)\.svg$/.test(media.url) && <svg viewBox="227.94 76.40 12.22 14.31" className={estilos.vetor} focusable="false"><path fill="#42b9eb" d="M 234.046875 76.457031 C 230.710938 76.457031 227.992188 79.171875 227.992188 82.511719 C 227.992188 87.027344 233.636719 90.398438 233.878906 90.539062 L 234.046875 90.640625 L 234.21875 90.539062 C 234.460938 90.398438 240.105469 87.027344 240.105469 82.511719 C 240.105469 79.171875 237.386719 76.457031 234.046875 76.457031 Z M 234.046875 84.867188 C 232.746094 84.867188 231.691406 83.8125 231.691406 82.511719 C 231.691406 81.210938 232.746094 80.15625 234.046875 80.15625 C 235.347656 80.15625 236.402344 81.210938 236.402344 82.511719 C 236.402344 83.8125 235.347656 84.867188 234.046875 84.867188 Z M 234.046875 84.867188 " /></svg>}
                  {media && !/\/01-(82|85)\.svg$/.test(media.url) && <div className={estilos.recorte}>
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
        </div>)}
      </section>;
    })}
  </div>;
}

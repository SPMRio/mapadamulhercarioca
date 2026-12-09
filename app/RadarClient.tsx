"use client";

import InfograficoCanva from "./InfograficoCanva";
import { TEXTOS_REVISAO } from "./textos-revisao-cards";
import { TABELAS_CULTURA_REVISAO } from "./tabelas-cultura-revisao";
import { regioes } from "./regioes-administrativas";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

// Eixos temáticos oficiais do catálogo. São exibidos mesmo antes da carga de dados.
const temas = [
  "Visão geral",
  "Violência",
  "Cuidados",
  "Segurança pública",
  "Meninas",
  "Saúde",
  "Educação",
  "Emprego e renda",
  "Cultura",
  "Assistência social",
  "Mulheres",
  "CODIM",
];

// Cartela institucional SPM-Rio: ordem intercalada para distinguir categorias adjacentes.
const CORES_GRAFICOS = ["#6D2DAD", "#42B9EB", "#FAD049", "#67B7A8", "#C875A5", "#13335A", "#C488F4", "#247FB5", "#FFE28A", "#EBAAC5", "#83C9B5", "#E2C9F5"];
function coresPorCategoria(nomes: string[]): string[] {
  const fixa = (nome: string) => /^(mulheres?|meninas?|feminino)$/i.test(nome.trim()) ? "#6D2DAD"
    : /^(homens?|meninos?|masculino)$/i.test(nome.trim()) ? "#42B9EB" : undefined;
  const reservadas = new Set<string>(nomes.map(fixa).filter((cor): cor is NonNullable<ReturnType<typeof fixa>> => cor !== undefined));
  const livres = CORES_GRAFICOS.filter(cor => !reservadas.has(cor));
  let i = 0;
  return nomes.map(nome => fixa(nome) ?? livres[i++ % livres.length]);
}

const tituloEixo = (tema: string) => tema === "Visão geral" ? "Radar de Dados" : tema;

const faixas = [
  {
    label: "0–14",
    value: 19.2,
  },
  {
    label: "15–29",
    value: 21.8,
  },
  {
    label: "30–44",
    value: 23.6,
  },
  {
    label: "45–59",
    value: 19.4,
  },
  {
    label: "60+",
    value: 16,
  },
];

type Indicador = {
  indicador_id: string;
  titulo: string;
  descricao?: string;
  periodo: string;
  unidade: string;
  territorialidade: string;
  fonte: string;
  link_fonte: string;
  data_extracao?: string;
  nota: string;
  observacoes: string;
};

const tagsFormatacao = /(<\/?(?:strong|b|em|i|u|s|del|mark|small|sub|sup)\s*>|<br\s*\/?>)/gi;

function TextoFormatado({ texto }: { texto?: string }) {
  // Apenas tags sem atributos da lista acima entram no HTML. O restante vira texto.
  const html = (texto ?? "").split(tagsFormatacao).map((parte, indice) =>
    indice % 2 === 1 ? parte : parte.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"),
  ).join("");

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function formatarDataExtracao(valor?: string): string {
  const texto = valor?.trim() ?? "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/.exec(texto);
  const brasileira = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto);
  const ano = iso?.[1] ?? brasileira?.[3];
  const mes = iso?.[2] ?? brasileira?.[2].padStart(2, "0");
  const dia = iso?.[3] ?? brasileira?.[1].padStart(2, "0");
  if (!ano || !mes || !dia) return "";

  const data = new Date(`${ano}-${mes}-${dia}T00:00:00Z`);
  if (!Number.isFinite(data.getTime()) || data.getUTCDate() !== Number(dia)) return "";
  return `${dia}/${mes}/${ano}`;
}

type DadoCuidado = {
  indicador_id: string;
  tema: string;
  periodo: string;
  territorialidade: string;
  linha: string;
  coluna: string;
  valor: number;
  valor_original: number;
  texto: string;
  metrica: string;
  tipo_valor: string;
  escala: string;
  unidade: string;
  fonte: string;
  link_fonte: string;
  observacoes: string;
  nota_dado: string;
  formato_original: string;
  publicar: string;
};

function tabelaParaObjetos<T>(tabela: unknown[][]): T[] {
  if (!Array.isArray(tabela) || tabela.length < 2) return [];

  const cabecalho = tabela[0].map(String);

  return tabela.slice(1).map((linha) =>
    Object.fromEntries(
      cabecalho.map((campo, indice) => [campo, linha[indice] ?? ""]),
    ) as T,
  );
}

function numero(valor: unknown): number {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : 0;
}

function formatarValor(dado: DadoCuidado): string {
  const valorOriginal = numero(dado.valor);

  if (dado.tipo_valor === "percentual" || dado.metrica === "percentual") {
    const percentual = dado.escala === "0–1" ? valorOriginal * 100 : valorOriginal;
    return `${percentual.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    })}%`;
  }

  if (dado.tipo_valor === "moeda") {
    return valorOriginal.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 2,
    });
  }

  if (dado.metrica === "horas" || dado.unidade.toLowerCase().includes("hora")) {
    return `${valorOriginal.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    })} h`;
  }

  return valorOriginal.toLocaleString("pt-BR", {
    maximumFractionDigits: dado.tipo_valor === "inteiro" ? 0 : 2,
  });
}

const gruposIndicadores = [
  { prefixo: "3.1-", titulo: "Trabalho de cuidado e afazeres domésticos" },
  { prefixo: "3.2-", titulo: "Maternidade" },
  { prefixo: "3.3-", titulo: "Responsabilidade familiar e ausência paterna" },
  { prefixo: "3.4-", titulo: "Creche e educação infantil" },
  { prefixo: "3.5-", titulo: "Mulheres idosas e violência" },
];

function Donut({ value = 53.6 }: { value?: number }) {
  const style = {
    "--value": `${value * 3.6}deg`,
  } as CSSProperties;

  return (
    <div className="donut" style={style}>
      <div>
        <strong>
          {String(value).replace(".", ",")}%
        </strong>

        <span>da população</span>
      </div>
    </div>
  );
}

function Bars() {
  const dados = [
    {
      label: "Até 6",
      mulheres: 51.5,
      homens: 48.1,
    },
    {
      label: "7–13",
      mulheres: 51,
      homens: 48.8,
    },
    {
      label: "14–17",
      mulheres: 37.4,
      homens: 62.4,
    },
    {
      label: "18–25",
      mulheres: 26.2,
      homens: 73.6,
    },
    {
      label: "26–35",
      mulheres: 30.2,
      homens: 69.6,
    },
    {
      label: "36–45",
      mulheres: 34.4,
      homens: 65.5,
    },
    {
      label: "46–60",
      mulheres: 39.7,
      homens: 60.2,
    },
    {
      label: "60+",
      mulheres: 46.6,
      homens: 53.3,
    },
  ];

  return (
    <div
      className="stack-chart"
      aria-label="Distribuição por sexo e faixa etária"
    >
      {dados.map((dado) => (
        <div
          className="stack-col"
          key={dado.label}
        >
          <div
            className="stack"
            title={`${dado.label}: ${dado.homens}% homens e ${dado.mulheres}% mulheres`}
          >
            <span
              className="women"
              style={{
                height: `${dado.mulheres}%`,
              }}
            >
              {dado.mulheres >= 34 &&
                `${String(dado.mulheres).replace(".", ",")}%`}
            </span>

            <span
              className="men"
              style={{
                height: `${dado.homens}%`,
              }}
            >
              {dado.homens >= 48 &&
                `${String(dado.homens).replace(".", ",")}%`}
            </span>
          </div>

          <small>{dado.label}</small>
        </div>
      ))}
    </div>
  );
}

function PainelCuidados({
  indicadores,
  dados,
  carregando,
  erro,
}: {
  indicadores: Indicador[];
  dados: DadoCuidado[];
  carregando: boolean;
  erro: string;
}) {
  const [indicadorSelecionado, setIndicadorSelecionado] =
    useState("3.1-1");

  const indicador = indicadores.find(
    (item) => item.indicador_id === indicadorSelecionado,
  );

  const linhas = dados.filter(
    (item) => item.indicador_id === indicadorSelecionado,
  );

  const metricas = Array.from(
    new Set(linhas.map((item) => item.metrica).filter(Boolean)),
  );

  const [metricaSelecionada, setMetricaSelecionada] =
    useState("");

  useEffect(() => {
    const preferida = metricas.includes("percentual")
      ? "percentual"
      : metricas[0] ?? "";

    setMetricaSelecionada(preferida);
  }, [indicadorSelecionado]);

  const linhasGrafico = linhas
    .filter(
      (item) =>
        (!metricaSelecionada || item.metrica === metricaSelecionada) &&
        item.coluna !== "Coluna 1",
    )
    .slice(0, 12);

  const maiorValor = Math.max(
    ...linhasGrafico.map((item) => Math.abs(numero(item.valor))),
    1,
  );

  function localizar(
    indicadorId: string,
    filtros: { linha?: string; coluna?: string; periodo?: string; tipo?: string },
  ) {
    return dados.find((item) => {
      if (item.indicador_id !== indicadorId) return false;
      if (filtros.linha && item.linha !== filtros.linha) return false;
      if (filtros.coluna && item.coluna !== filtros.coluna) return false;
      if (filtros.periodo && item.periodo !== filtros.periodo) return false;
      if (filtros.tipo && item.tipo_valor !== filtros.tipo) return false;
      return true;
    });
  }

  const horasMulheres = localizar("3.1-1", { coluna: "Mulheres" });
  const horasHomens = localizar("3.1-1", { coluna: "Homens" });
  const horasNegras = localizar("3.1-2", { coluna: "Negras" });
  const horasBrancas = localizar("3.1-2", { coluna: "Brancas" });
  const mulheresMaes = localizar("3.2-2", {
    linha: "Mães",
    tipo: "percentual",
  });
  const coberturaCreche = localizar("3.4-6", {
    periodo: "2024",
    coluna: "Percentual Rio de Janeiro",
    tipo: "percentual",
  });

  const diferencaGenero =
    numero(horasMulheres?.valor) - numero(horasHomens?.valor);
  const diferencaRacial =
    numero(horasNegras?.valor) - numero(horasBrancas?.valor);

  if (carregando) {
    return <div className="care-state">Carregando dados de Cuidados…</div>;
  }

  if (erro) {
    return <div className="care-state error">{erro}</div>;
  }

  return (
    <>
      <div className="section-title care-title">
        <span>03.</span>

        <div>
          <p>CUIDADOS</p>
          <h2>Quem cuida, quanto cuida e com qual apoio</h2>
          <small>
            Uma síntese sobre trabalho de cuidado, maternidade e acesso
            aos serviços no município do Rio de Janeiro.
          </small>
        </div>
      </div>

      <div className="care-kpis">
        <article className="care-kpi purple">
          <span>SOBRECARGA FEMININA</span>
          <strong>{horasMulheres ? formatarValor(horasMulheres) : "—"}</strong>
          <p>
            por semana, <b>{diferencaGenero.toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} horas a mais</b> que os homens
          </p>
        </article>

        <article className="care-kpi lilac">
          <span>DESIGUALDADE RACIAL</span>
          <strong>{horasNegras ? formatarValor(horasNegras) : "—"}</strong>
          <p>
            entre mulheres negras, <b>{diferencaRacial.toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })} horas a mais</b> que entre brancas
          </p>
        </article>

        <article className="care-kpi white">
          <span>MULHERES QUE SÃO MÃES</span>
          <strong>{mulheresMaes ? formatarValor(mulheresMaes) : "—"}</strong>
          <p>Aproximadamente <b>1,97 milhão</b> de mulheres, em 2022</p>
        </article>

        <article className="care-kpi yellow">
          <span>ATENDIMENTO EM CRECHES</span>
          <strong>{coberturaCreche ? formatarValor(coberturaCreche) : "—"}</strong>
          <p><b>2,6 pontos percentuais abaixo</b> da meta do PNE, em 2024</p>
        </article>
      </div>

      <section className="indicator-explorer">
        <div className="explorer-head">
          <div>
            <span>BASE COMPLETA</span>
            <h3>Explore os indicadores de Cuidados</h3>
            <p>Selecione um indicador para abrir seus dados, fonte e notas.</p>
          </div>

          <label>
            INDICADOR
            <select
              value={indicadorSelecionado}
              onChange={(event) => setIndicadorSelecionado(event.target.value)}
            >
              {gruposIndicadores.map((grupo) => (
                <optgroup label={grupo.titulo} key={grupo.prefixo}>
                  {indicadores
                    .filter((item) => item.indicador_id.startsWith(grupo.prefixo))
                    .map((item) => (
                      <option value={item.indicador_id} key={item.indicador_id}>
                        {item.titulo.replace(/^\S+\s*-?\s*/, "")}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>

        {indicador && (
          <div className="indicator-detail">
            <div className="indicator-meta">
              <b>{indicador.indicador_id}</b>
              <span>{indicador.periodo || "Período não informado"}</span>
              <span>{indicador.territorialidade || "Município"}</span>
            </div>

            <h4>{indicador.titulo.replace(/^\S+\s*-?\s*/, "")}</h4>

            {metricas.length > 1 && (
              <div className="metric-tabs">
                {metricas.map((metrica) => (
                  <button
                    type="button"
                    className={metricaSelecionada === metrica ? "active" : ""}
                    onClick={() => setMetricaSelecionada(metrica)}
                    key={metrica}
                  >
                    {metrica}
                  </button>
                ))}
              </div>
            )}

            <div className="indicator-body">
              <div className="dynamic-chart">
                {linhasGrafico.map((item, index) => {
                  const largura = Math.max(
                    3,
                    (Math.abs(numero(item.valor)) / maiorValor) * 100,
                  );
                  const rotulo = [item.linha, item.coluna]
                    .filter(Boolean)
                    .filter((parte, posicao, lista) => lista.indexOf(parte) === posicao)
                    .join(" · ");

                  return (
                    <div className="dynamic-row" key={`${item.indicador_id}-${item.periodo}-${item.linha}-${item.coluna}-${index}`}>
                      <div>
                        <span>{rotulo}</span>
                        <b>{formatarValor(item)}</b>
                      </div>
                      <i style={{ width: `${largura}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className="data-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Categoria</th>
                      <th>Recorte</th>
                      <th>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {linhas.map((item, index) => (
                      <tr key={`${item.indicador_id}-${item.periodo}-${item.linha}-${item.coluna}-${index}`}>
                        <td>{item.linha}</td>
                        <td>{item.coluna}</td>
                        <td>{item.tipo_valor==="texto"?(item.texto||"—"):String(item.valor??"").trim()!==""&&Number.isFinite(Number(item.valor))?formatarValor(item):(item.texto||"—")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="indicator-source">
              <p>
                <b>Fonte:</b> <TextoFormatado texto={indicador.fonte || linhas[0]?.fonte} />
                {(indicador.link_fonte || linhas[0]?.link_fonte) && (
                  <>
                    {" "}
                    <a
                      href={indicador.link_fonte || linhas[0]?.link_fonte}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir fonte
                    </a>
                  </>
                )}
              </p>
              {(indicador.observacoes || linhas[0]?.observacoes) && (
                <p><b>Nota:</b> <TextoFormatado texto={indicador.observacoes || linhas[0]?.observacoes} /></p>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

// Formatação apenas visual: o valor original do período continua no BigQuery.
function identificarTrimestre(periodo: string): { ano: number; trimestre: number } | null {
  const valor = periodo.trim();
  const anoPrimeiro = valor.match(/^((?:19|20)\d{2})-(?:T([1-4])|([1-4])T)$/i);
  if (anoPrimeiro) return { ano: Number(anoPrimeiro[1]), trimestre: Number(anoPrimeiro[2] || anoPrimeiro[3]) };
  const triPrimeiro = valor.match(/^([1-4])T-?((?:19|20)\d{2})$/i);
  if (triPrimeiro) return { ano: Number(triPrimeiro[2]), trimestre: Number(triPrimeiro[1]) };
  const rotulo = valor.match(/^((?:19|20)\d{2})\s*\|\s*([1-4])[º°]?\s*(?:trimestre|tri\.?)$/i);
  if (rotulo) return { ano: Number(rotulo[1]), trimestre: Number(rotulo[2]) };
  return null;
}

const MESES_CURTOS=["Jan.","Fev.","Mar.","Abr.","Mai.","Jun.","Jul.","Ago.","Set.","Out.","Nov.","Dez."];
function identificarMes(periodo:string):{ano:number;mes:number}|null{
  const t=periodo.trim();
  const iso=t.match(/^((?:19|20)\d{2})[-/](0?[1-9]|1[0-2])$/);
  if(iso)return {ano:Number(iso[1]),mes:Number(iso[2])};
  const breve=t.match(/^([a-z]{3})\.?\/((?:19|20)\d{2})$/i);
  if(breve){const i=MESES_CURTOS.findIndex(m=>m.slice(0,3).toLowerCase()===breve[1].toLowerCase());if(i>=0)return {ano:Number(breve[2]),mes:i+1};}
  return null;
}

function exibirPeriodo(periodo: string): string {
  const valor = periodo.trim();
  const tri = identificarTrimestre(valor);
  if(tri)return tri.ano + " | " + tri.trimestre + "º Tri.";
  const mes=identificarMes(valor);
  return mes?MESES_CURTOS[mes.mes-1]+"/"+mes.ano:valor;
}

function exibirTerritorio(territorio: string): string {
  const nome = territorio.trim();
  switch (nome.toLowerCase()) {
    case "rj":
      return "Estado do Rio de Janeiro";
    case "rio de janeiro":
      return "Município do Rio de Janeiro";
    default:
      return nome;
  }
}

type DadoEixo01 = {
  id_indicador: string;
  periodo: string;
  territorio: string;
  categoria_recorte: string;
  serie_subrecorte: string;
  metrica?: string;
  valor: string | number;
  publicar: string;
  atualizado_em?: string;
  tipo_valor?: string;
  escala?: string;
  texto?: string;
  unidade_dado?: string;
  nota_dado?: string;
  situacao?: string;
  ordem?: number;
  linha_tabela?: number;
  coluna_tabela?: number;
};
// Percentuais no modelo atual são pontos percentuais: 1 = 1%, 0.096 = 0,096%.
function ehPercentual(d: DadoEixo01): boolean {
  return d.unidade_dado?.trim() === "%" || /percentual|proporção|porcentagem/i.test(d.metrica ?? "") || d.tipo_valor === "percentual" || d.escala === "0–1";
}
function valorExibicao(d: DadoEixo01): number {
  // Conversão exclusivamente para registros legados com escala explícita.
  return Number(d.valor) * (ehPercentual(d) && d.escala === "0–1" ? 100 : 1);
}
function percentualExibicao(n: number): string {
  return n.toLocaleString("pt-BR", { maximumFractionDigits: 9 }) + "%";
}
function GraficoRendimento({ dados, aba }: { dados: DadoEixo01[]; aba: "grafico" | "tabela" }) {
  // O recorte por gênero pode estar na coluna Série ou Categoria da planilha.
  const genero = (d: DadoEixo01) => {
    const recortes = [d.serie_subrecorte, d.categoria_recorte]
      .map(v => (v ?? "").trim().toLocaleLowerCase("pt-BR"));
    if (recortes.includes("mulheres")) return "Mulheres";
    if (recortes.includes("homens")) return "Homens";
    return "";
  };
  const publicados = dados.filter(d => d.id_indicador === "1.2.1" &&
    String(d.publicar).trim().toUpperCase() === "SIM" &&
    Boolean(genero(d)) &&
    numeroCelulaTabela(d));
  const [tooltip, setTooltip] = useState<null | { serie: string; periodo: string; valor: number; cor: string; left: number; top: number }>(null);
  if (!publicados.length) return (
    <div className="radar-chart-empty" role="status">
      <p>Não há dados publicados com os recortes Homens e Mulheres neste indicador. Confira as colunas Série e Categoria do Eixo 01.</p>
    </div>
  );
  const periodoOrdem = (p: string) => ordenarPeriodo(p);
  const periodos = Array.from(new Set(publicados.map(d => d.periodo)))
    .sort((a, b) => periodoOrdem(a) - periodoOrdem(b));
  const series = [
    { nome: "Mulheres", cor: "#6D2DAD" },
    { nome: "Homens", cor: "#42B9EB" },
  ];
  const valores = publicados.map(d => Number(d.valor));
  const {piso:min,teto:max,marcas}=escalaLinhas(valores);
  const amplitude = max-min;
  const W = 900, H = 390, left = 88, right = 28, top = 30, bottom = 54;
  const x = (i: number) => left + (periodos.length > 1 ? i / (periodos.length - 1) : 0.5) * (W-left-right);
  const y = (v: number) => top + (max-v)/amplitude * (H-top-bottom);
  const moeda = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const mostrarTooltip = (e: React.MouseEvent<SVGCircleElement> | React.FocusEvent<SVGCircleElement>, serie: string, periodo: string, valor: number, cor: string) => {
    const ponto = e.currentTarget.getBoundingClientRect();
    const container = e.currentTarget.closest(".radar-real-chart")?.getBoundingClientRect();
    if (!container) return;
    setTooltip({ serie, periodo, valor, cor, left: ponto.left + ponto.width / 2 - container.left, top: ponto.top - container.top - 10 });
  };
  return (
    <div className="radar-real-chart">
      {aba === "grafico" && <>
      <div className="radar-series-legend">
        {series.map(serie => <span key={serie.nome}><i style={{ background: serie.cor }} />{serie.nome}</span>)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label="Rendimento médio mensal em reais por trimestre, mulheres e homens"
        style={{ width: "100%", height: "auto", display: "block" }}>
        {marcas.map((valor,i) => {
          return <g key={i}>
            <line x1={left} x2={W-right} y1={y(valor)} y2={y(valor)} stroke="#e4dfeb" />
            <text x={left-12} y={y(valor)+4} fontSize="14" fill="#52657b" textAnchor="end">{moeda(valor)}</text>
          </g>;
        })}
        {periodos.map((periodo, i) => <text key={periodo} x={x(i)} y={H-20}
          textAnchor="middle" fontSize="14" fill="#30435f">{exibirPeriodo(periodo)}</text>)}
        {series.map(serie => {
          const pontos = periodos.map((periodo, i) => {
            const dado = publicados.find(d => d.periodo === periodo && genero(d) === serie.nome);
            return dado ? { periodo, indice: i, valor: Number(dado.valor) } : null;
          }).filter((p): p is { periodo: string; indice: number; valor: number } => p !== null);
          return <g key={serie.nome}>
            {pontos.length > 1 && <polyline points={pontos.map(p => `${x(p.indice)},${y(p.valor)}`).join(" ")}
              fill="none" stroke={serie.cor} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" className="radar-animated-line" pathLength={1} />}
            {pontos.map(p => <circle key={p.periodo} cx={x(p.indice)} cy={y(p.valor)} r="6"
              fill={serie.cor} stroke="#fff" strokeWidth="2" tabIndex={0} role="img"
              aria-label={`${serie.nome}, ${exibirPeriodo(p.periodo)}: ${moeda(p.valor)}`}
              onMouseEnter={e => mostrarTooltip(e, serie.nome, p.periodo, p.valor, serie.cor)}
              onMouseMove={e => mostrarTooltip(e, serie.nome, p.periodo, p.valor, serie.cor)}
              onMouseLeave={() => setTooltip(null)}
              onFocus={e => mostrarTooltip(e, serie.nome, p.periodo, p.valor, serie.cor)}
              onBlur={() => setTooltip(null)}
            />)}
          </g>;
        })}
      </svg>
      {tooltip && (
        <div className="radar-chart-tooltip" style={{ left: tooltip.left, top: tooltip.top }} role="status">
          <span className="radar-tooltip-series"><i style={{ background: tooltip.cor }} />{tooltip.serie}</span>
          <strong>{exibirPeriodo(tooltip.periodo)}</strong>
          <b>{moeda(tooltip.valor)}</b>
        </div>
      )}
      </>}
      {aba === "tabela" && <div className="radar-data-table-wrap radar-table-standalone">
        <table>
          <thead><tr><th>Trimestre</th>{series.map(serie=><th key={serie.nome}>{serie.nome}</th>)}</tr></thead>
          <tbody>{periodos.map(periodo => <tr key={periodo}>
            <td>{exibirPeriodo(periodo)}</td>
            {series.map(serie => {
              const dado = publicados.find(d => d.periodo === periodo && genero(d) === serie.nome);
              return <td key={serie.nome}>{dado ? moeda(Number(dado.valor)) : "—"}</td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>}
    </div>
  );
}


// Tooltip centralizado e posicionado fora das áreas com rolagem dos gráficos.
// Mede o tamanho real da caixa e escolhe automaticamente acima ou abaixo da barra.
function BarraComTooltip({
  className, style, cor, serie, categoria, valor, ariaLabel, children,
}: {
  className: string;
  style?: CSSProperties;
  cor: string;
  serie: string;
  categoria?: string;
  valor: string;
  ariaLabel: string;
  children?: ReactNode;
}) {
  const barra = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState(false);
  const [posicao, setPosicao] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    if (!ativo || !barra.current || !caixa.current) return;
    const localizar = () => {
      if (!barra.current || !caixa.current) return;
      const alvo = barra.current.getBoundingClientRect();
      const tooltip = caixa.current.getBoundingClientRect();
      const margem = 10;
      const espacoAcima = alvo.top - margem;
      const espacoAbaixo = window.innerHeight - alvo.bottom - margem;
      const colocarAcima = espacoAcima >= tooltip.height + margem ||
        (espacoAcima >= espacoAbaixo && espacoAcima >= tooltip.height);
      const x = Math.max(margem, Math.min(alvo.left + alvo.width / 2 - tooltip.width / 2, window.innerWidth - tooltip.width - margem));
      const idealY = colocarAcima ? alvo.top - tooltip.height - margem : alvo.bottom + margem;
      const y = Math.max(margem, Math.min(idealY, window.innerHeight - tooltip.height - margem));
      setPosicao({x, y});
    };
    localizar();
    window.addEventListener("resize", localizar);
    // Evita tooltip parado durante rolagem vertical/horizontal.
    window.addEventListener("scroll", localizar, true);
    return () => {
      window.removeEventListener("resize", localizar);
      window.removeEventListener("scroll", localizar, true);
    };
  }, [ativo]);
  return <>
    <div ref={barra} className={className} style={style} role="img" tabIndex={0}
      aria-label={ariaLabel}
      onMouseEnter={() => {setPosicao(null);setAtivo(true);}}
      onMouseLeave={() => setAtivo(false)}
      onFocus={() => {setPosicao(null);setAtivo(true);}}
      onBlur={() => setAtivo(false)}>{children}</div>
    {ativo && createPortal(
      <div ref={caixa} className="radar-unified-tooltip radar-tooltip-floating" role="status"
        style={{left:posicao?.x ?? -9999,top:posicao?.y ?? -9999,visibility:posicao ? "visible" : "hidden"}}>
        <strong><i style={{background:cor}} />{serie}</strong>
        {categoria && categoria !== serie && <span>{categoria}</span>}
        <b>{valor}</b>
      </div>, document.body
    )}
  </>;
}


/** Para comparar categorias em barras, exibe o registro mais recente de cada
 * combinação de território/categoria/série/métrica. Não altera o histórico
 * usado pelas tabelas e pelas evoluções temporais. */
function ordenarPeriodo(periodo: string): number {
  // A ordenação usa o valor normalizado, não o rótulo visual por extenso.
  const valor = String(periodo ?? "").trim();
  const tri = identificarTrimestre(valor);
  if (tri) return tri.ano * 100 + tri.trimestre * 3;
  const mensal=identificarMes(valor);
  if(mensal)return mensal.ano*100+mensal.mes;
  const anos = [...valor.matchAll(/(?:19|20)\d{2}/g)].map(m => Number(m[0]));
  if (!anos.length) return -1;
  const ano = Math.max(...anos);
  const mes = valor.match(/^((?:19|20)\d{2})[-/.](0?[1-9]|1[0-2])(?:\D|$)/);
  const semestre = valor.match(/(?:S|SEM(?:ESTRE)?)[\s.-]*([12])/i);
  return ano * 100 + (mes ? Number(mes[2]) : semestre ? Number(semestre[1]) * 6 : 0);
}
function registrosMaisRecentes<T extends DadoEixo01>(registros: T[]): T[] {
  const grupos = new Map<string, T>();
  for (const registro of registros) {
    const chave = JSON.stringify([
      registro.territorio?.trim().toLowerCase(), registro.categoria_recorte?.trim().toLowerCase(),
      registro.serie_subrecorte?.trim().toLowerCase(), registro.metrica?.trim().toLowerCase(),
      registro.unidade_dado?.trim().toLowerCase(), registro.tipo_valor?.trim().toLowerCase()
    ]);
    const anterior = grupos.get(chave);
    if (!anterior || ordenarPeriodo(registro.periodo) > ordenarPeriodo(anterior.periodo) ||
      (ordenarPeriodo(registro.periodo) === ordenarPeriodo(anterior.periodo) &&
       String(registro.atualizado_em ?? "") > String(anterior.atualizado_em ?? ""))) {
      grupos.set(chave, registro);
    }
  }
  return Array.from(grupos.values());
}


// Comparativo: cada série ocupa um painel, a categoria fica no eixo X
// e cada período é uma linha. Compartilha a escala vertical entre painéis.
function GraficoComparativo({ dados, titulo }: { dados: DadoEixo01[]; titulo: string }) {
  const [pagina, setPagina] = useState(0);
  const [metricaSelecionada, setMetricaSelecionada] = useState("");
  const [pontoAtivoComparativo, setPontoAtivoComparativo] = useState<null | {serie:string;categoria:string;periodo:string;valor:string;cor:string;x:number;y:number}>(null);
  const metricas = Array.from(new Set(dados.map(d => (d.metrica ?? "").trim()).filter(Boolean)));
  const metrica = metricas.includes(metricaSelecionada) ? metricaSelecionada : metricas[0] || "";
  const filtrados = metricas.length > 1 ? dados.filter(d => (d.metrica ?? "").trim() === metrica) : dados;
  const registros = new Map<string, DadoEixo01>();
  for (const d of filtrados) {
    if (d.tipo_valor === "texto" || String(d.valor).trim() === "" || !Number.isFinite(Number(d.valor))) continue;
    const chave = JSON.stringify([d.serie_subrecorte.trim(), d.categoria_recorte.trim(), d.territorio.trim(), d.periodo.trim()]);
    const anterior = registros.get(chave);
    if (!anterior || String(d.atualizado_em ?? "") > String(anterior.atualizado_em ?? "")) registros.set(chave, d);
  }
  const linhas = Array.from(registros.values());
  const series = ordenarLegendasDimensionais(Array.from(new Set(linhas.map(d => d.serie_subrecorte.trim()).filter(Boolean))),dados[0]?.id_indicador==="2.1.92",dados[0]?.id_indicador);
  const periodos = Array.from(new Set(linhas.map(d => d.periodo.trim()).filter(Boolean)))
    .sort((a,b) => ordenarPeriodo(a)-ordenarPeriodo(b) || a.localeCompare(b,"pt-BR",{numeric:true}));
  const percentual = linhas.length > 0 && linhas.every(ehPercentual);
  const valor = valorExibicao;
  const {piso,teto,marcas,formatar:formatarEixo} = escalaLinhas(linhas.map(valor),percentual);
  const formatar = (n:number) => n.toLocaleString("pt-BR",{maximumFractionDigits:percentual?9:2})+(percentual?"%":"");
  const cores = CORES_GRAFICOS;
  const paginas = Math.ceil(series.length/2);
  const paginaAtual = Math.min(pagina,Math.max(0,paginas-1));
  const visiveis = series.slice(paginaAtual*2,paginaAtual*2+2);
  const y = (n:number) => 245-(n-piso)/(teto-piso)*195;
  if (!series.length) return <div className="radar-chart-empty"><p>O comparativo precisa da coluna Série preenchida.</p></div>;
  return <div className="radar-comparativo-root" aria-label={`Comparativo: ${titulo}`}>
    {metricas.length>1 && <div className="radar-view-controls" aria-label="Métrica do comparativo">
      {metricas.map(m=><button key={m} type="button" className={metrica===m?"active":""}
        onClick={()=>{setMetricaSelecionada(m);setPagina(0);setPontoAtivoComparativo(null);}}>{m}</button>)}
    </div>}
    {paginas>1 && <div className="radar-comparativo-pages">
      <span>Séries {paginaAtual*2+1}–{Math.min(series.length,paginaAtual*2+2)} de {series.length}</span>
      <button type="button" disabled={paginaAtual===0} onClick={()=>{setPagina(p=>Math.max(0,p-1));setPontoAtivoComparativo(null);}}>Anteriores</button>
      <button type="button" disabled={paginaAtual===paginas-1} onClick={()=>{setPagina(p=>Math.min(paginas-1,p+1));setPontoAtivoComparativo(null);}}>Próximas</button>
    </div>}
    <div className="radar-comparativo-grid">
      {visiveis.map(serie=>{
        const grupo=linhas.filter(d=>d.serie_subrecorte.trim()===serie);
        const territorios=new Set(grupo.map(d=>d.territorio.trim()).filter(Boolean));
        const nomeCategoria=(d:DadoEixo01)=>[
          territorios.size>1?d.territorio.trim():"",
          d.categoria_recorte.trim()
        ].filter(Boolean).join(" · ")||"Total";
        // Faixas etárias: menor idade primeiro. Outras categorias: maior valor primeiro.
        // Para preservar a comparação, usa o mesmo critério nos dois painéis.
        const idadeInicial=inicioFaixaEtaria;
        const todasCategorias=Array.from(new Set(linhas.map(d=>d.categoria_recorte.trim()).filter(Boolean)));
        const saoFaixasEtarias=dimensaoEtaria(todasCategorias,titulo);
        const maiorPorCategoria=new Map<string,number>();
        for(const d of linhas){
          const categoria=d.categoria_recorte.trim();
          maiorPorCategoria.set(categoria,Math.max(maiorPorCategoria.get(categoria)??-Infinity,valor(d)));
        }
        const categorias=Array.from(new Set(grupo.map(nomeCategoria)))
          .sort((a,b)=>{
            const dadoA=grupo.find(d=>nomeCategoria(d)===a);
            const dadoB=grupo.find(d=>nomeCategoria(d)===b);
            const chaveA=dadoA?.categoria_recorte.trim()??a;
            const chaveB=dadoB?.categoria_recorte.trim()??b;
            const escolaridade=compararEscolaridade(chaveA,chaveB,dados[0]?.id_indicador??"");
            if(escolaridade!==null)return escolaridade;
            if(saoFaixasEtarias){
              return compararFaixasEtarias(chaveA,chaveB);
            }else if(dados[0]?.id_indicador==="2.1.92"){
              return compararCategoriasGrafico(chaveA,chaveB,0,0,false,true);
            }else{
              const diferenca=(maiorPorCategoria.get(chaveB)??0)-(maiorPorCategoria.get(chaveA)??0);
              if(diferenca!==0)return diferenca;
            }
            return a.localeCompare(b,"pt-BR",{numeric:true});
          });
        const x=(i:number)=>categorias.length===1?260:65+i/(categorias.length-1)*390;
        return <section className="radar-comparativo-panel" key={serie} aria-label={serie}>
          <h4>{serie}</h4>
          <div className="radar-comparativo-legend">
            {periodos.map((periodo,i)=><span key={periodo}>
              <i style={{background:cores[i%cores.length]}}/>{exibirPeriodo(periodo)}
            </span>)}
          </div>
          <svg className="radar-comparativo-linechart" viewBox="0 0 520 315" role="img"
            aria-label={`Evolução por categoria e período de ${serie}`}>
            {marcas.map((tick,i)=>{
              return <g key={i}>
                <line x1="65" x2="455" y1={y(tick)} y2={y(tick)} stroke="#e9e0f0"/>
                <text x="57" y={y(tick)+4} fontSize="11" textAnchor="end" fill="#5d5375">{formatarEixo(tick)}</text>
              </g>;
            })}
            {categorias.map((categoria,i)=>{
              const partes=categoria.replace(/\s+e\s+mais$/i," e mais").split(" ");
              const meio=Math.ceil(partes.length/2);
              const rotulo1=partes.length>2?partes.slice(0,meio).join(" "):categoria;
              const rotulo2=partes.length>2?partes.slice(meio).join(" "):"";
              return <text key={categoria} x={x(i)} y="270" textAnchor="middle" fontSize="10" fill="#53657c">
                <tspan x={x(i)}>{rotulo1}</tspan>
                {rotulo2&&<tspan x={x(i)} dy="12">{rotulo2}</tspan>}
              </text>;
            })}
            {periodos.map((periodo,i)=>{
              const cor=cores[i%cores.length];
              const pontos=categorias.map((categoria,j)=>{
                const d=grupo.find(d=>nomeCategoria(d)===categoria&&d.periodo.trim()===periodo);
                return d?{x:x(j),y:y(valor(d)),valor:valor(d),categoria}:null;
              });
              const trechos:{x:number;y:number;valor:number;categoria:string}[][]=[];
              let atual:{x:number;y:number;valor:number;categoria:string}[]=[];
              for(const ponto of pontos){
                if(ponto){atual.push(ponto);}else if(atual.length){trechos.push(atual);atual=[];}
              }
              if(atual.length)trechos.push(atual);
              return <g key={periodo}>
                {trechos.filter(t=>t.length>1).map((trecho,j)=><polyline key={j}
                  points={trecho.map(p=>`${p.x},${p.y}`).join(" ")} stroke={cor}
                  strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round"/>)}
                {pontos.filter((p):p is {x:number;y:number;valor:number;categoria:string}=>p!==null)
                  .map((p,j)=><g key={j}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill={cor} stroke="#fff" strokeWidth="1.5"
                      tabIndex={0} aria-label={`${serie}, ${p.categoria}, ${exibirPeriodo(periodo)}: ${formatar(p.valor)}`}
                      onMouseEnter={()=>setPontoAtivoComparativo({serie,categoria:p.categoria,periodo:exibirPeriodo(periodo),valor:formatar(p.valor),cor,x:p.x,y:p.y})}
                      onMouseLeave={()=>setPontoAtivoComparativo(null)}
                      onFocus={()=>setPontoAtivoComparativo({serie,categoria:p.categoria,periodo:exibirPeriodo(periodo),valor:formatar(p.valor),cor,x:p.x,y:p.y})}
                      onBlur={()=>setPontoAtivoComparativo(null)}
                    />
                    <text x={p.x} y={p.y+(i%2===0?-11:17)} fontSize="10" textAnchor="middle" fill="#34415c">
                      {formatar(p.valor)}
                    </text>
                  </g>)}
              </g>;
            })}
            {pontoAtivoComparativo?.serie===serie && (()=>{
              const p=pontoAtivoComparativo;
              const tx=Math.max(7,Math.min(333,p.x-90));
              const ty=p.y<105?p.y+16:p.y-84;
              return <g className="radar-comparativo-tooltip-svg" transform={`translate(${tx} ${ty})`} pointerEvents="none" role="presentation">
                <rect x="0" y="0" width="180" height="72" rx="10" fill="#fff" stroke="#d9cce8" strokeWidth="1.1" />
                <circle cx="12" cy="15" r="4" fill={p.cor}/>
                <text x="23" y="19" fontSize="12" fontWeight="700" fill="#243456">{p.periodo}</text>
                <text x="12" y="38" fontSize="11" fill="#53657c">{p.categoria.length>27?p.categoria.slice(0,26)+"…":p.categoria}</text>
                <text x="12" y="59" fontSize="15" fontWeight="700" fill="#243456">{p.valor}</text>
              </g>;
            })()}
          </svg>
        </section>;
      })}
    </div>
  </div>;
}

// Ordenação compartilhada entre os gráficos: faixa etária crescente, demais valores decrescentes.
// Escala comum para linhas: aproxima o domínio dos dados sem alterar os valores.
function escalaLinhas(valores: number[], percentual = false) {
  const finitos = valores.filter(Number.isFinite);
  const minimo = finitos.length ? Math.min(...finitos) : 0;
  const maximo = finitos.length ? Math.max(...finitos) : 1;
  const amplitude = maximo - minimo;
  const margem = amplitude > 0 ? amplitude * 0.1 : Math.max(Math.abs(maximo)*0.02, 0.01);
  const inferior = minimo >= 0 ? Math.max(0, minimo-margem) : minimo-margem;
  const superior = percentual && maximo <= 100 ? Math.min(100,maximo+margem) : maximo+margem;
  const bruto = Math.max(Number.EPSILON,(superior-inferior)/4);
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const n = bruto/potencia;
  const passo = (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*potencia;
  const piso = Math.floor(inferior/passo)*passo;
  const teto = Math.max(piso+passo,Math.ceil(superior/passo)*passo);
  const marcas = Array.from({length:Math.round((teto-piso)/passo)+1},(_,i)=>piso+i*passo);
  const casas = Math.min(15,Math.max(0,-Math.floor(Math.log10(passo))+1));
  const formatar = (v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:casas})+(percentual?"%":"");
  return {piso,teto,marcas,formatar};
}

type FaixaEtaria = { inicio:number; fim:number; rotulo:string };

function interpretarFaixaEtaria(rotulo:string): FaixaEtaria | null {
  const texto=rotulo.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()
    .replace(/\b(?:anso|anos?|ano\(s\))\b/g,"ano").replace(/\s+/g," ");
  const unidade=(n:number)=>n===1?"ano":"anos";
  const plausivel=(n:number)=>Number.isFinite(n)&&n>=0&&n<=130;
  if (/^(?:<\s*1|menor(?:es)?\s+(?:de|que)\s*1|menos\s+de\s*1|abaixo\s+de\s*1|inferior(?:es)?\s+a\s*1)(?:\s*ano(?:\s+de\s+idade)?)?$/.test(texto)
    || /^0\s*[-–—−]\s*11\s*mes(?:es)?$/.test(texto)) return {inicio:0,fim:0,rotulo:"Menor de 1 ano"};
  const intervalo=texto.match(/^(?:entre\s+|de\s+)?(\d{1,3})\s*(?:a|ate|[-–—−])\s*(\d{1,3})(?:\s*ano(?:\s+de\s+idade)?)?$/);
  if(intervalo){
    const a=Number(intervalo[1]),b=Number(intervalo[2]);
    if(plausivel(a)&&plausivel(b)&&a<=b)return {inicio:a,fim:b,rotulo:a+"–"+b+" anos"};
  }
  const aberto=texto.match(/^(?:>=\s*|≥\s*)?(\d{1,3})\s*(?:\+|(?:ano\s*)?(?:ou|e)\s*mais)(?:\s*ano)?$/)
    ?? texto.match(/^(?:>=|≥)\s*(\d{1,3})(?:\s*ano)?$/);
  if(aberto&&plausivel(Number(aberto[1]))){const n=Number(aberto[1]);return {inicio:n,fim:Infinity,rotulo:n+"+ anos"};}
  const ate=texto.match(/^ate\s*(\d{1,3})(?:\s*ano(?:\s+de\s+idade)?)?$/);
  if(ate&&plausivel(Number(ate[1]))){const n=Number(ate[1]);return {inicio:0,fim:n,rotulo:"Até "+n+" "+unidade(n)};}
  const menor=texto.match(/^(?:<\s*|menor(?:es)?\s+(?:de|que)\s*|menos\s+de\s*|abaixo\s+de\s*|inferior(?:es)?\s+a\s*)(\d{1,3})(?:\s*ano(?:\s+de\s+idade)?)?$/);
  if(menor&&plausivel(Number(menor[1]))){const n=Number(menor[1]);return {inicio:0,fim:n-0.5,rotulo:"Menor de "+n+" "+unidade(n)};}
  // A notação original -20 não informa se o limite é inclusivo: preserve-a.
  const limiteCompacto=texto.match(/^[-−–]\s*(\d{1,3})(?:\s*ano)?$/);
  if(limiteCompacto&&plausivel(Number(limiteCompacto[1]))){const n=Number(limiteCompacto[1]);return {inicio:0,fim:n,rotulo:"-"+n+" anos"};}
  const acima=texto.match(/^(?:>\s*|acima\s+de\s*|mais\s+de\s*)(\d{1,3})(?:\s*ano)?$/);
  if(acima&&plausivel(Number(acima[1]))){const n=Number(acima[1]);return {inicio:n+1,fim:Infinity,rotulo:"Mais de "+n+" "+unidade(n)};}
  const simples=texto.match(/^(\d{1,3})\s*ano(?:\s+de\s+idade)?$/);
  if(simples&&plausivel(Number(simples[1]))){const n=Number(simples[1]);return {inicio:n,fim:n,rotulo:n+" "+unidade(n)};}
  return null;
}
function faixaNoRotulo(rotulo:string):FaixaEtaria|null{
  for(const parte of rotulo.split(" · ")){const faixa=interpretarFaixaEtaria(parte);if(faixa)return faixa;}
  return null;
}
function inicioFaixaEtaria(rotulo: string): number | null {
  return faixaNoRotulo(rotulo)?.inicio??null;
}
function categoriaSemIdade(nome:string):boolean {
  return /^(?:total(?: geral)?|ignorado|ignorada|n[aã]o informad[oa]|sem informa[çc][ãa]o|idade desconhecida|n[aã]o preenchid[oa]|sem declara[çc][ãa]o)$/i.test(nome.trim());
}
function ordemRacaCategoria(rotulo:string):number{
  for(const parte of rotulo.split(" · ")){
    const nome=parte.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
    if(/^branc[oa]s?$/.test(nome))return 0;
    if(/^pard[oa]s?$/.test(nome))return 1;
    if(/^pret[oa]s?$/.test(nome))return 2;
    if(/^amarel[oa]s?$/.test(nome))return 3;
    if(/^indigena(s)?$/.test(nome))return 4;
    if(categoriaSemIdade(nome))return 6;
  }
  return 5;
}
function dimensaoEtaria(nomes:string[],titulo=""):boolean{
  return nomes.some(n=>inicioFaixaEtaria(n)!==null) &&
    (nomes.every(n=>inicioFaixaEtaria(n)!==null||categoriaSemIdade(n)) ||
      /faixa\s+et[aá]ria|\bidade\b/i.test(titulo));
}
function compararFaixasEtarias(a:string,b:string):number{
  const fa=faixaNoRotulo(a),fb=faixaNoRotulo(b);
  if(fa&&fb){
    if(fa.inicio!==fb.inicio)return fa.inicio-fb.inicio;
    if(fa.fim!==fb.fim)return fa.fim-fb.fim;
  }else if(fa||fb)return fa?-1:1;
  return a.localeCompare(b,"pt-BR",{numeric:true});
}
function ordemEscolaridade(rotulo:string,id:string):number|null{
  if(!["2.3.11","2.3.12","6.6.3","6.6.7"].includes(id))return null;
  for(const parte of rotulo.split(" · ")){
    const n=parte.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[ªº°]/g,"").replace(/\s+/g," ").trim();
    if(/^(?:ignorada?|ignorado|nao informad[oa]|sem informacao|sem declaracao)$/.test(n))return 90;
    if(/^nao se aplica$/.test(n))return 100;
    if(/^(?:analfabet[oa]|sem escolaridade|sem instrucao)$/.test(n))return -1;
    if(id.startsWith("2.3.")){
      if(/fundamental|\bef\b/.test(n))return 0;
      if(/medio/.test(n))return 1;
      if(/superior/.test(n))return 2;
    }else{
      if(/1\s*(?:a|[-–])\s*4\s*(?:serie|ano).*incomplet/.test(n))return 0;
      if(/4\s*(?:serie|ano).*complet/.test(n))return 1;
      if(/5\s*(?:a|[-–])\s*8\s*(?:serie|ano).*incomplet/.test(n))return 2;
      if(/fundamental.*complet/.test(n)&&!/incomplet/.test(n))return 3;
      if(/medio.*incomplet/.test(n))return 4;
      if(/medio.*complet/.test(n))return 5;
      if(/superior.*incomplet/.test(n))return 6;
      if(/superior.*complet/.test(n))return 7;
    }
  }
  return null;
}
function compararEscolaridade(a:string,b:string,id:string):number|null{
  const x=ordemEscolaridade(a,id),y=ordemEscolaridade(b,id);
  if(x===null&&y===null)return null;
  return (x??80)-(y??80)||a.localeCompare(b,"pt-BR",{numeric:true});
}
function compararCategoriasGrafico(a: string, b: string, valorA: number, valorB: number, etarias: boolean, raca=false,id=""): number {
  const escolaridade=compararEscolaridade(a,b,id);
  if(escolaridade!==null)return escolaridade;
  if(etarias)return compararFaixasEtarias(a,b);
  if(raca)return ordemRacaCategoria(a)-ordemRacaCategoria(b)||a.localeCompare(b,"pt-BR",{numeric:true});
  return valorB-valorA||a.localeCompare(b,"pt-BR",{numeric:true});
}
function ordenarLegendasDimensionais(nomes:string[],raca=false,id=""):string[]{
  if(nomes.some(n=>ordemEscolaridade(n,id)!==null))nomes.sort((a,b)=>compararEscolaridade(a,b,id)??a.localeCompare(b,"pt-BR",{numeric:true}));
  else if(dimensaoEtaria(nomes))nomes.sort(compararFaixasEtarias);
  else if(raca)nomes.sort((a,b)=>ordemRacaCategoria(a)-ordemRacaCategoria(b)||a.localeCompare(b,"pt-BR",{numeric:true}));
  return nomes;
}
function normalizarRotulosEtarios(dados:DadoEixo01[],titulo:string):DadoEixo01[]{
  // Só normaliza a dimensão etária na apresentação. Nunca consolida dois registros
  // que tenham categorias diferentes no mesmo período, território e recorte.
  const campos=["categoria_recorte","serie_subrecorte"] as const;
  let resultado=dados;
  for(const campo of campos){
    const nomes=Array.from(new Set(resultado.map(d=>d[campo].trim()).filter(Boolean)));
    if(!dimensaoEtaria(nomes,titulo))continue;
    const outro=campo==="categoria_recorte"?"serie_subrecorte":"categoria_recorte";
    const grupos=new Map<string,Set<string>>();
    const chave=(d:DadoEixo01,normalizado:string)=>JSON.stringify([d.id_indicador,d.periodo,d.territorio,d[outro],d.metrica,d.unidade_dado,d.tipo_valor,normalizado]);
    for(const d of resultado){
      const nome=interpretarFaixaEtaria(d[campo])?.rotulo;
      if(!nome)continue;
      const k=chave(d,nome);
      if(!grupos.has(k))grupos.set(k,new Set());
      grupos.get(k)!.add(d[campo]);
    }
    // Se houver aliases simultâneos, preserve os originais em todo o indicador.
    if([...grupos.values()].some(g=>g.size>1))continue;
    resultado=resultado.map(d=>{
      const nome=interpretarFaixaEtaria(d[campo])?.rotulo;
      return nome&&nome!==d[campo]?{...d,[campo]:nome}:d;
    });
  }
  return resultado;
}

// Barras agrupadas: as séries ficam lado a lado dentro da mesma categoria.
function GraficoHorizontalAgrupado({dados,titulo,formatar}:{dados:DadoEixo01[];titulo:string;formatar:(d:DadoEixo01)=>string}) {
  const series = ordenarLegendasDimensionais(Array.from(new Set(dados.map(d=>d.serie_subrecorte.trim()))).sort((a,b)=>a.localeCompare(b,"pt-BR")),dados[0]?.id_indicador==="2.1.92" && dados.some(d=>ordemRacaCategoria(d.serie_subrecorte)<5),dados[0]?.id_indicador);
  const cores = coresPorCategoria(series);
  const grupos = new Map<string,{nome:string;dados:DadoEixo01[]}>();
  const variosTerritorios = new Set(dados.map(d=>d.territorio)).size>1;
  const variosPeriodos = new Set(dados.map(d=>d.periodo)).size>1;
  const variasMetricas = new Set(dados.map(d=>d.metrica)).size>1;
  for(const d of dados){
    const chave=JSON.stringify([d.categoria_recorte.trim(),d.territorio,d.periodo,d.metrica??"",d.unidade_dado??""]);
    const nome=[d.categoria_recorte.trim(),variosTerritorios?d.territorio.trim():"",variosPeriodos?exibirPeriodo(d.periodo):"",variasMetricas?d.metrica:""].filter(Boolean).join(" · ");
    if(!grupos.has(chave)) grupos.set(chave,{nome,dados:[]});
    grupos.get(chave)!.dados.push(d);
  }
  const maiorGrupo=(g:{dados:DadoEixo01[]})=>Math.max(...g.dados.map(d=>Math.abs(valorExibicao(d))));
  const categoriasEtarias = dimensaoEtaria(dados.map(d=>d.categoria_recorte),titulo);
  const raca = dados[0]?.id_indicador==="2.1.92";
  const linhas=[...grupos.values()].sort((a,b)=>compararCategoriasGrafico(a.dados[0].categoria_recorte,b.dados[0].categoria_recorte,maiorGrupo(a),maiorGrupo(b),categoriasEtarias,raca,dados[0]?.id_indicador)||a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}));
  const maior=Math.max(0,...dados.map(d=>Math.abs(valorExibicao(d))));
  const bruto=Math.max(0.000001,maior/4);
  const potencia=10**Math.floor(Math.log10(bruto));
  const n=bruto/potencia;
  const passo=(n<=1?1:n<=2?2:n<=5?5:10)*potencia;
  const teto=Math.max(passo,Math.ceil(maior/passo)*passo);
  const percentual=dados.every(ehPercentual);
  return <div className="radar-horizontal-chart" role="region" aria-label={`Barras horizontais agrupadas: ${titulo}`}>
    <div className="radar-view-legend" style={{display:"flex",flexWrap:"wrap",gap:16,marginBottom:16}}>
      {series.map((s,i)=><span key={s} style={{display:"inline-flex",alignItems:"center",gap:7}}><i style={{backgroundColor:cores[i],width:10,height:10,borderRadius:"50%",display:"inline-block"}}/>{s}</span>)}
    </div>
    <div className="radar-horizontal-axis" aria-hidden="true">{[0,1,2,3,4].map(t=><span key={t}>{(teto*t/4).toLocaleString("pt-BR",{maximumFractionDigits:9})}{percentual?"%":""}</span>)}</div>
    <div className="radar-horizontal-list" style={{display:"flex",flexDirection:"column",gap:20}}>
      {linhas.map((g,i)=><div key={i} style={{borderBottom:"1px solid #e8e0ec",paddingBottom:14}}>
        <strong style={{display:"block",marginBottom:8}}>{g.nome}</strong>
        <div style={{display:"flex",flexDirection:"column",gap:7}}>
          {[...g.dados].sort((a,b)=>series.indexOf(a.serie_subrecorte.trim())-series.indexOf(b.serie_subrecorte.trim())).map((d,j)=>{
            const serie=d.serie_subrecorte.trim();
            const cor=cores[series.indexOf(serie)];
            const valor=Math.abs(valorExibicao(d));
            return <div className="radar-horizontal-row" key={j}>
              <div className="radar-horizontal-meta"><span>{serie}</span><strong>{formatar(d)}</strong></div>
              <div className="radar-horizontal-track">
                {[0,1,2,3,4].map(t=><i key={t} className="radar-horizontal-gridline" style={{left:`${t*25}%`}}/>)}
                <BarraComTooltip className="radar-horizontal-bar" style={{width:`${valor/teto*100}%`,backgroundColor:cor}} cor={cor} serie={serie} categoria={g.nome} valor={formatar(d)} ariaLabel={`${g.nome}, ${serie}: ${formatar(d)}`}/>
              </div>
            </div>;
          })}
        </div>
      </div>)}
    </div>
  </div>;
}

type ItemTooltipCategoria = { serie: string; cor: string; periodo: string; valor: string };

// Uma única caixa para todas as séries da categoria; não fica recortada pelo gráfico.
function CategoriaComTooltip({rotulo,itens,children}: {rotulo:string;itens:ItemTooltipCategoria[];children:ReactNode}) {
  const grupo = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [foco, setFoco] = useState(false);
  const [posicao,setPosicao] = useState<{x:number;y:number}|null>(null);
  const ativo = (hover || foco) && itens.length > 0;
  const periodos = [...new Set(itens.map(item => item.periodo))];
  const periodoComum = periodos.length === 1 ? periodos[0] : "";
  useLayoutEffect(() => {
    if (!ativo) return;
    const localizar = () => {
      if (!grupo.current || !caixa.current) return;
      const area = grupo.current.getBoundingClientRect();
      if (area.bottom < 0 || area.top > window.innerHeight || area.right < 0 || area.left > window.innerWidth) {
        setPosicao(null); return;
      }
      const barras = Array.from(grupo.current.querySelectorAll(".radar-grouped-bar")).map(b => b.getBoundingClientRect());
      const topo = barras.length ? Math.min(...barras.map(b=>b.top)) : area.top;
      const tamanho = caixa.current.getBoundingClientRect();
      const margem = 12;
      const x = Math.max(margem, Math.min(area.left + area.width / 2 - tamanho.width / 2, window.innerWidth - tamanho.width - margem));
      const acima = topo - tamanho.height - margem;
      const y = Math.max(margem,Math.min(acima >= margem ? acima : topo + margem,window.innerHeight - tamanho.height - margem));
      setPosicao({x,y});
    };
    localizar();
    window.addEventListener("resize",localizar);
    window.addEventListener("scroll",localizar,true);
    return () => {
      window.removeEventListener("resize",localizar);
      window.removeEventListener("scroll",localizar,true);
    };
  },[ativo,itens.length,rotulo]);
  const descricao = [rotulo,...itens.map(item=>`${item.serie}, ${item.periodo}: ${item.valor}`)].join("; ");
  return <>
    <div ref={grupo} className={`radar-grouped-category${ativo ? " is-tooltip-active" : ""}`} role="img" tabIndex={0} aria-label={descricao}
      onMouseEnter={()=>{setPosicao(null);setHover(true);}}
      onMouseLeave={()=>setHover(false)}
      onFocus={()=>{if(!hover)setPosicao(null);setFoco(true);}}
      onBlur={()=>setFoco(false)}
      onKeyDown={event=>{if(event.key==="Escape"){setHover(false);setFoco(false);}}}>
      {children}
    </div>
    {ativo && createPortal(
      <div ref={caixa} className="radar-category-tooltip" role="tooltip" style={{left:posicao?.x??-9999,top:posicao?.y??-9999,visibility:posicao?"visible":"hidden"}}>
        <div className="radar-category-tooltip-heading">
          <strong>{rotulo}</strong>
          {periodoComum && <span>{periodoComum}</span>}
        </div>
        <div className="radar-category-tooltip-rows">
          {itens.map(item=><div className="radar-category-tooltip-row" key={item.serie}>
            <i style={{backgroundColor:item.cor}} aria-hidden="true"/>
            <span>{item.serie}{!periodoComum && item.periodo && <small>{item.periodo}</small>}</span>
            <b>{item.valor}</b>
          </div>)}
        </div>
      </div>,document.body)}
  </>;
}

function GraficoBarrasAgrupadas({ dados, titulo }: { dados: DadoEixo01[]; titulo: string }) {
  const series = Array.from(new Set(dados.map(d => d.serie_subrecorte.trim()).filter(Boolean)))
    .sort((a, b) => {
      const ordemSerie = (nome: string) => /mulher/i.test(nome) ? 0 : /homem/i.test(nome) ? 1 : 2;
      return ordemSerie(a) - ordemSerie(b) || a.localeCompare(b, "pt-BR");
    });
  ordenarLegendasDimensionais(series,dados[0]?.id_indicador==="2.1.92" && series.some(nome=>ordemRacaCategoria(nome)<5),dados[0]?.id_indicador);
  const territorios = new Set(dados.map(d => d.territorio.trim()).filter(Boolean));
  const grupos = new Map<string, { rotulo: string; valores: Map<string, DadoEixo01> }>();
  for (const d of dados) {
    // Séries de uma mesma categoria podem ter períodos de referência diferentes.
    // Isso não cria uma segunda categoria; o período fica no tooltip de cada barra.
    const rotulo = [territorios.size > 1 ? d.territorio.trim() : "", d.categoria_recorte].filter(Boolean).join(" · ");
    const chave = JSON.stringify([d.territorio, d.categoria_recorte, d.metrica ?? ""]);
    if (!grupos.has(chave)) grupos.set(chave, { rotulo, valores: new Map() });
    grupos.get(chave)!.valores.set(d.serie_subrecorte.trim(), d);
  }
  const linhas = Array.from(grupos.values());
  const faixasEtarias = dimensaoEtaria(linhas.map(g=>g.rotulo),titulo);
  linhas.sort((a,b) => compararCategoriasGrafico(
    a.rotulo,b.rotulo,
    Math.max(0,...Array.from(a.valores.values()).map(d=>Number(d.valor))),
    Math.max(0,...Array.from(b.valores.values()).map(d=>Number(d.valor))),
    faixasEtarias,dados[0]?.id_indicador==="2.1.92",dados[0]?.id_indicador
  ));
  // A orientação é determinada pelo tipo cadastrado, nunca pela quantidade de categorias.
  const porcentagem = dados.every(ehPercentual);
  const valor = valorExibicao;
  const maior = Math.max(0, ...dados.map(d => Math.max(0, valor(d))));
  const bruto = Math.max(0.25, maior / 4);
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const normalizado = bruto / potencia;
  const passo = (normalizado <= 1 ? 1 : normalizado <= 2 ? 2 : normalizado <= 5 ? 5 : 10) * potencia;
  const teto = Math.max(passo, Math.ceil(maior / passo) * passo);
  const numero = (n: number) => n.toLocaleString("pt-BR", {maximumFractionDigits: porcentagem ? 9 : Number.isInteger(passo) ? 0 : 2});
  const formato = (n: number) => numero(n) + (porcentagem ? "%" : "");
  const coresSeries = coresPorCategoria(series);
  const cor = (_serie: string, i: number) => coresSeries[i];
  return <div className="radar-grouped-root">
    <div className="radar-view-legend">
      {series.map((serie, i) => <span key={serie} className="radar-grouped-legend">
        <i style={{background:cor(serie,i)}} aria-hidden="true" />{serie}
      </span>)}
    </div>
    {<div className="radar-grouped-scroll" role="region" tabIndex={0} aria-label={`Barras agrupadas: ${titulo}`}>
      <div className="radar-grouped-chart">
        <div className="radar-grouped-plot">
          {[0,1,2,3,4].map(i => <div key={i} className="radar-grouped-gridline" style={{bottom:`${i*25}%`}}>
            <span>{formato(teto*i/4)}</span>
          </div>)}
          <div className="radar-grouped-categories">
            {linhas.map((grupo,i) => {
              const itens = series.flatMap((serie,j) => {
                const dado = grupo.valores.get(serie);
                return dado ? [{serie, cor:cor(serie,j), periodo:exibirPeriodo(dado.periodo), valor:formato(Math.max(0,valor(dado)))}] : [];
              });
              return <CategoriaComTooltip key={i} rotulo={grupo.rotulo} itens={itens}>
                <div className="radar-grouped-bars" aria-hidden="true">
                  {series.map((serie,j) => {
                    const dado = grupo.valores.get(serie);
                    if (!dado) return <div key={serie} className="radar-grouped-bar-slot"/>;
                    const n = Math.max(0, valor(dado));
                    return <div className="radar-grouped-bar-slot" key={serie}>
                      <div className="radar-grouped-bar" style={{height:`${n/teto*100}%`,backgroundColor:cor(serie,j)}} />
                    </div>;
                  })}
                </div>
                <span className="radar-grouped-label">{grupo.rotulo}</span>
              </CategoriaComTooltip>;
            })}
          </div>
        </div>
      </div>
    </div>}
  </div>;
}

// Quando as categorias diferem por série (Brancos/Negros vs Brancas/Negras),
// mantém as colunas juntas em dois grupos, sem inventar correspondência entre rótulos.
function GraficoBarrasSeparadasPorSerie({ dados, titulo }: { dados: DadoEixo01[]; titulo: string }) {
  const series=Array.from(new Set(dados.map(d=>d.serie_subrecorte.trim()).filter(Boolean)))
    .sort((a,b)=>/homens?/i.test(a)?-1:/homens?/i.test(b)?1:a.localeCompare(b,"pt-BR"));
  ordenarLegendasDimensionais(series,false,dados[0]?.id_indicador);
  const percentual=dados.length>0 && dados.every(ehPercentual);
  const valor=valorExibicao;
  const maior=Math.max(0,...dados.map(d=>valor(d)));
  const bruto=Math.max(0.01,maior/4);
  const potencia=10**Math.floor(Math.log10(bruto));
  const n=bruto/potencia;
  const passo=(n<=1?1:n<=2?2:n<=5?5:10)*potencia;
  const teto=Math.max(passo,Math.ceil(maior/passo)*passo);
  const formato=(n:number)=>n.toLocaleString("pt-BR",{maximumFractionDigits:percentual?9:2})+(percentual?"%":"");
  const cores=coresPorCategoria(series);
  return <div className="radar-series-separated" role="region" aria-label={`Barras agrupadas por série: ${titulo}`}>
    <div className="radar-series-separated-plot">
      {[0,1,2,3,4].map(i=><div key={i} className="radar-series-separated-grid" style={{bottom:`${i*25}%`}}>
        <span>{formato(teto*i/4)}</span>
      </div>)}
      <div className="radar-series-separated-groups">
        {series.map((serie,si)=>{
          const valores=dados.filter(d=>d.serie_subrecorte.trim()===serie)
            .sort((a,b)=>compararCategoriasGrafico(a.categoria_recorte,b.categoria_recorte,valor(a),valor(b),
              dimensaoEtaria(dados.map(d=>d.categoria_recorte),titulo),dados[0]?.id_indicador==="2.1.92",dados[0]?.id_indicador));
          return <div className="radar-series-separated-group" key={serie}>
            <div className="radar-series-separated-bars">
              {valores.map((d,i)=>{
                const v=Math.max(0,valor(d));
                const cor=cores[si%cores.length];
                return <div className="radar-series-separated-item" key={`${d.categoria_recorte}-${i}`}>
                  <BarraComTooltip className="radar-series-separated-bar" style={{height:`${v/teto*100}%`,background:cor}}
                    cor={cor} serie={serie} categoria={`${d.categoria_recorte} · ${exibirPeriodo(d.periodo)}`}
                    valor={formato(v)} ariaLabel={`${serie}, ${d.categoria_recorte}: ${formato(v)}`}/>
                  <span className="radar-series-separated-category">{d.categoria_recorte||"Total"}</span>
                </div>;
              })}
            </div>
            <strong className="radar-series-separated-title">{serie}</strong>
          </div>;
        })}
      </div>
    </div>
  </div>;
}

// Barras empilhadas: uma barra por combinação de dimensões, uma cor por série.
// Valores são agregados somente dentro da mesma combinação de período, território,
// categoria, série e métrica; nunca mistura métricas distintas.
function GraficoBarrasEmpilhadas({ dados, titulo }: { dados: DadoEixo01[]; titulo: string }) {
  const [metricaSelecionada, setMetricaSelecionada] = useState("");
  const validos = dados.filter(d => d.tipo_valor !== "texto" && String(d.valor).trim() !== "" && Number.isFinite(Number(d.valor)));
  const metricas = Array.from(new Set(validos.map(d => (d.metrica ?? "").trim()).filter(Boolean)));
  const metrica = metricas.includes(metricaSelecionada) ? metricaSelecionada : metricas[0] || "";
  const linhas = metricas.length > 1 ? validos.filter(d => (d.metrica ?? "").trim() === metrica) : validos;
  const distintos = (selecionar: (d: DadoEixo01) => string) =>
    new Set(linhas.map(d => selecionar(d).trim()).filter(Boolean)).size;
  const multiTerritorio = distintos(d => d.territorio) > 1;
  const multiCategoria = distintos(d => d.categoria_recorte) > 1;
  const multiPeriodo = distintos(d => d.periodo) > 1;
  const multiSerie = distintos(d => d.serie_subrecorte) > 1;
  // O gráfico empilhado é definido pelas dimensões dos dados, não pelo ID do indicador.
  // Períodos representam colunas; categorias ou séries distintas representam segmentos.
  const categoriaSegmento = multiCategoria && (multiPeriodo || multiTerritorio || !multiSerie);
  const grupo = (d: DadoEixo01, territorio: string) => {
    const partes = [
      multiTerritorio ? territorio.trim() : "",
      multiPeriodo ? exibirPeriodo(d.periodo) : "",
      !categoriaSegmento && multiCategoria ? d.categoria_recorte.trim() : "",
    ].filter(Boolean);
    return partes.join(" · ") ||
      (categoriaSegmento ? exibirPeriodo(d.periodo) || territorio || "Total" :
        d.categoria_recorte || territorio || exibirPeriodo(d.periodo) || "Total");
  };
  const serie = (d: DadoEixo01) => categoriaSegmento
    ? d.categoria_recorte.trim() || "Não informada"
    : d.serie_subrecorte.trim() || d.categoria_recorte.trim() || "Valor";
  const registros = new Map<string, { nome: string; partes: Map<string, number> }>();
  const nomesSeries: string[] = [];
  const percentual = linhas.length > 0 && linhas.every(ehPercentual);

  let existemNegativos = false;
  for (const d of linhas) {
    const valor = valorExibicao(d);
    if (valor < 0) { existemNegativos = true; continue; }
    const chave = grupo(d, d.territorio);
    const nomeSerie = serie(d);
    if (!nomesSeries.includes(nomeSerie)) nomesSeries.push(nomeSerie);
    if (!registros.has(chave)) registros.set(chave, { nome: grupo(d, d.territorio.trim()), partes: new Map() });
    const partes = registros.get(chave)!.partes;
    partes.set(nomeSerie, (partes.get(nomeSerie) ?? 0) + valor);
  }
  const barras = Array.from(registros, ([chave, barra]) => ({ chave, ...barra })).sort((a,b) =>
    multiPeriodo ? ordenarPeriodo(a.nome)-ordenarPeriodo(b.nome) ||
      a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}) : a.nome.localeCompare(b.nome,"pt-BR",{numeric:true})
  );
  const ordemRaca = (nome:string) => /branc/i.test(nome)?0:/pret/i.test(nome)?1:/pard/i.test(nome)?2:/amarel/i.test(nome)?3:4;
  const categoriasRaca = categoriaSegmento && nomesSeries.every(nome => ordemRaca(nome)<4);
  const racaEspecifica = dados[0]?.id_indicador==="2.1.92" && nomesSeries.some(nome=>ordemRacaCategoria(nome)<5);
  if (racaEspecifica || dimensaoEtaria(nomesSeries,titulo) || nomesSeries.some(nome=>ordemEscolaridade(nome,dados[0]?.id_indicador??"")!==null)) ordenarLegendasDimensionais(nomesSeries,racaEspecifica,dados[0]?.id_indicador);
  else if (categoriasRaca) nomesSeries.sort((a,b)=>ordemRaca(a)-ordemRaca(b)||a.localeCompare(b,"pt-BR"));
  if(!multiPeriodo && barras.some(b=>ordemEscolaridade(b.nome,dados[0]?.id_indicador??"")!==null))barras.sort((a,b)=>compararEscolaridade(a.nome,b.nome,dados[0]?.id_indicador??"")??0);
  else if(!multiPeriodo && dimensaoEtaria(barras.map(b=>b.nome),titulo))barras.sort((a,b)=>compararFaixasEtarias(a.nome,b.nome));
  else if(!multiPeriodo && dados[0]?.id_indicador==="2.1.92")barras.sort((a,b)=>compararCategoriasGrafico(a.nome,b.nome,0,0,false,true));
  // Cada coluna representa 100% do total daquele grupo.
  const numero = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: Number.isInteger(v) ? 0 : 2 });
  const porcentagem = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
  const descricaoSegmento = (quantidade: number, total: number) => {
    const participacao = total > 0 ? quantidade / total * 100 : 0;
    return percentual ? percentualExibicao(quantidade) : `${numero(quantidade)} · ${porcentagem(participacao)}`;
  };
  const cores = coresPorCategoria(nomesSeries);
  if (!barras.length) return <div className="radar-chart-empty"><p>Dados ainda não disponíveis para barras empilhadas.</p></div>;
  return <div className="radar-stacked-root radar-stacked-responsive">
    {metricas.length > 1 && <div className="radar-view-controls" aria-label="Selecionar métrica">
      {metricas.map(m => <button type="button" key={m} className={metrica === m ? "active" : ""} onClick={() => setMetricaSelecionada(m)}>{m}</button>)}
    </div>}
    <div className="radar-view-legend">
      {nomesSeries.map((nome, i) => <span key={nome} className="radar-stacked-legend-item">
        <i style={{ background: cores[i % cores.length] }} aria-hidden="true" />{nome}
      </span>)}
    </div>
    <div className="radar-stacked-scroll" role="region" tabIndex={0} aria-label={`Gráfico de barras empilhadas: ${titulo}`}>
      <div className="radar-stacked-chart" style={{ minWidth: 0 }}>
        <div className="radar-stacked-plot">
          {[0,1,2,3,4].map(i => <div className="radar-stacked-gridline" key={i} style={{ bottom: `${i * 25}%` }}>
            <span>{i * 25}%</span>
          </div>)}
          <div className="radar-stacked-columns">
            {barras.map(barra => {
              const total = Array.from(barra.partes.values()).reduce((a, v) => a + v, 0);
              return <div className="radar-stacked-item" key={barra.chave}>
                <div className="radar-stacked-stack" style={{ height: total > 0 ? "100%" : "0%" }} aria-label={`${barra.nome}: ${percentual ? "100%" : numero(total)}`}>
                  {nomesSeries.map((nome, i) => {
                    const valor = barra.partes.get(nome) ?? 0;
                    if (valor <= 0) return null;
                    const participacao = valor / total * 100;
                    const rotulo = descricaoSegmento(valor, total);
                    return <BarraComTooltip key={nome} className="radar-stacked-segment"
                      style={{ height: `${participacao}%`, background: cores[i % cores.length] }}
                      cor={cores[i % cores.length]} serie={nome} categoria={barra.nome} valor={rotulo}
                      ariaLabel={`${barra.nome}, ${nome}: ${rotulo}`}>
                      {participacao >= 9 && <span className="radar-stacked-segment-label">
                        {percentual ? percentualExibicao(valor) : <>{numero(valor)}<small>{porcentagem(participacao)}</small></>}
                      </span>}
                    </BarraComTooltip>;
                  })}
                </div>
                {!percentual && total > 0 && <span className="radar-stacked-total">Total: {numero(total)}</span>}
                <span className="radar-stacked-label" title={barra.nome}>{barra.nome}</span>
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>
    {existemNegativos && <p className="radar-data-notice">Valores negativos não foram incluídos nas barras empilhadas.</p>}
  </div>;
}


/** Série histórica por recorte: só liga pontos de observações do mesmo
 * território, categoria, série, métrica e unidade. Não mistura períodos distintos. */
function chaveSerieHistorica(d: DadoEixo01): string {
  return JSON.stringify([d.territorio?.trim(),d.categoria_recorte?.trim(),d.serie_subrecorte?.trim(),
    d.metrica?.trim(),d.unidade_dado?.trim(),d.tipo_valor?.trim()]);
}
// Comparativos por raça/cor: a série geral deve vir de dados publicados,
// nunca de uma média aritmética simples entre brancas e negras.
function normalizarTituloRaca(titulo:string):string{
  return titulo.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim().replace(/[.\s]+$/,"");
}
type TipoComparativoRaca="jornada"|"rendimento"|"desocupacao"|"ocupadas"|"informalidade";
function tipoComparativoRaca(titulo:string):TipoComparativoRaca|null{
  const t=normalizarTituloRaca(titulo);
  if(/^media da jornada habitual de todos os trabalhos entre mulheres,? por raca\s*\/\s*cor\b/.test(t))return "jornada";
  if(/^rendimento medio mensal entre mulheres brancas e negras\b/.test(t))return "rendimento";
  if(/^taxa de desocupacao entre mulheres brancas e negras\b/.test(t))return "desocupacao";
  if(/^percentual de mulheres brancas e negras ocupadas\b/.test(t))return "ocupadas";
  if(/^taxa de informalidade entre mulheres brancas e negras\b/.test(t))return "informalidade";
  return null;
}
function recorteMulheresPorRaca(d:DadoEixo01):"Brancas"|"Negras"|"Mulheres"|"outro"{
  const n=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const campos=[n(d.categoria_recorte??""),n(d.serie_subrecorte??"")];
  if(campos.some(v=>/^(?:homens?|masculino|sexo masculino)$/.test(v)))return "outro";
  if(campos.some(v=>/^(?:mulheres? )?branc[oa]s?$/.test(v)))return "Brancas";
  if(campos.some(v=>/^(?:mulheres? )?negr[oa]s?$/.test(v)))return "Negras";
  const geral=(v:string)=>/^(?:|total(?: geral)?|geral|todas(?: as mulheres)?|mulheres?|feminino|sexo feminino)$/.test(v);
  if(campos.every(geral))return "Mulheres";
  return "outro";
}
function prepararComparativoMulheresPorRaca(dados:DadoEixo01[],proprios:DadoEixo01[],indicadores:Indicador[],tipo:TipoComparativoRaca){
  const raca=proprios.filter(d=>["Brancas","Negras"].includes(recorteMulheresPorRaca(d)));
  if(tipo==="informalidade"||(tipo==="desocupacao"&&proprios.some(d=>d.id_indicador==="8.3.2"))){
    const principal=raca.map(d=>({...d,categoria_recorte:recorteMulheresPorRaca(d),serie_subrecorte:""}));
    return {principal,historico:principal,temTotal:false};
  }
  const prefixo=tipo==="jornada"?"media da jornada habitual de todos os trabalhos":tipo==="rendimento"?"rendimento medio mensal":tipo==="desocupacao"?"taxa de desocupacao":"";
  const baseTitulo=new RegExp("^"+prefixo+" entre (?:mulheres|mulheres e homens|homens e mulheres),? no municipio do rio de janeiro$");
  const idBase=tipo==="desocupacao"?"8.3.1":null;
  const bases=indicadores.filter(i=>tipo!=="ocupadas"&&(baseTitulo.test(normalizarTituloRaca(i.titulo))||(idBase!==null&&i.indicador_id===idBase)));
  const ids=new Set(bases.map(i=>i.indicador_id));
  const ambos=new Set(bases.filter(i=>i.indicador_id===idBase||/entre (?:mulheres e homens|homens e mulheres)/.test(normalizarTituloRaca(i.titulo))).map(i=>i.indicador_id));
  const explicitaMulheres=(d:DadoEixo01)=>[d.categoria_recorte,d.serie_subrecorte].some(v=>/^(?:mulheres?|feminino|sexo feminino|todas as mulheres)$/i.test((v??"").trim()));
  const assinatura=(d:DadoEixo01)=>JSON.stringify([d.territorio.trim().toLowerCase(),(d.metrica??"").trim().toLowerCase(),(d.unidade_dado??"").trim().toLowerCase(),(d.tipo_valor??"").trim().toLowerCase(),(d.escala??"").trim()]);
  const assinaturas=new Set(raca.map(assinatura));
  const validos=(d:DadoEixo01)=>d.tipo_valor!=="texto"&&String(d.valor).trim()!==""&&Number.isFinite(Number(d.valor))&&!!d.periodo.trim();
  const internos=proprios.filter(d=>recorteMulheresPorRaca(d)==="Mulheres"&&validos(d)&&assinaturas.has(assinatura(d)));
  const externos=dados.filter(d=>ids.has(d.id_indicador)&&(!ambos.has(d.id_indicador)||explicitaMulheres(d))&&recorteMulheresPorRaca(d)==="Mulheres"&&validos(d)&&assinaturas.has(assinatura(d)));
  const totais=new Map<string,DadoEixo01>();
  const conflitos=new Set<string>();
  // Não escolhe arbitrariamente entre duas séries gerais incompatíveis.
  for(const d of externos.concat(internos)){
    const chave=JSON.stringify([assinatura(d),d.periodo.trim()]);
    const anterior=totais.get(chave);
    if(anterior&&Number(anterior.valor)!==Number(d.valor))conflitos.add(chave);
    else totais.set(chave,d);
  }
  for(const chave of conflitos)totais.delete(chave);
  const rotular=(d:DadoEixo01)=>({...d,categoria_recorte:recorteMulheresPorRaca(d),serie_subrecorte:""});
  const principal=raca.map(rotular);
  const geral=Array.from(totais.values()).map(rotular);
  return {principal,historico:[...principal,...geral],temTotal:new Set(geral.map(d=>d.periodo.trim())).size>=2};
}

function legendaGenero(d:DadoEixo01):string|null{
  const partes=[d.categoria_recorte,d.serie_subrecorte].map(v=>(v??"").trim().toLowerCase());
  if(partes.some(v=>/^(mulheres?|feminino|sexo feminino)$/.test(v)))return "Mulheres";
  if(partes.some(v=>/^(homens?|masculino|sexo masculino)$/.test(v)))return "Homens";
  return null;
}

function FaixaTooltipHistorico({periodo,x,esquerda,direita,topo,itens}:{periodo:string;x:number;esquerda:number;direita:number;topo:number;itens:ItemTooltipCategoria[]}){
  const alvo=useRef<SVGGElement>(null);
  const caixa=useRef<HTMLDivElement>(null);
  const [hover,setHover]=useState(false);
  const [foco,setFoco]=useState(false);
  const [pos,setPos]=useState<{x:number;y:number}|null>(null);
  const ativo=(hover||foco)&&itens.length>0;
  useLayoutEffect(()=>{
    if(!ativo)return;
    const localizar=()=>{
      const anchor=alvo.current?.querySelector(".radar-history-anchor");
      if(!anchor||!caixa.current)return;
      const a=anchor.getBoundingClientRect(),b=caixa.current.getBoundingClientRect(),m=12;
      if(a.bottom<0||a.top>window.innerHeight||a.right<0||a.left>window.innerWidth){setPos(null);return;}
      setPos({x:Math.max(m,Math.min(a.left-b.width/2,window.innerWidth-b.width-m)),y:Math.max(m,Math.min(a.top-b.height-m>=m?a.top-b.height-m:a.top+m,window.innerHeight-b.height-m))});
    };
    localizar();window.addEventListener("resize",localizar);window.addEventListener("scroll",localizar,true);
    return()=>{window.removeEventListener("resize",localizar);window.removeEventListener("scroll",localizar,true);};
  },[ativo,periodo,itens.length,topo]);
  return <>
    <g ref={alvo} tabIndex={itens.length?0:undefined} role="img" aria-label={[periodo,...itens.map(i=>i.serie+": "+i.valor)].join("; ")}
      onPointerEnter={()=>{setPos(null);setHover(true);}} onPointerLeave={()=>setHover(false)} onFocus={()=>{if(!hover)setPos(null);setFoco(true);}} onBlur={()=>setFoco(false)}
      onClick={()=>setHover(true)} onKeyDown={e=>{if(e.key==="Escape"){setHover(false);setFoco(false);}}} style={{cursor:"crosshair"}}>
      {ativo&&<line x1={x} x2={x} y1="50" y2="272" stroke="#b7a1cf" strokeWidth="1" strokeDasharray="4 4" pointerEvents="none"/>}
      <rect x={esquerda} y="48" width={Math.max(1,direita-esquerda)} height="258" fill="transparent" pointerEvents="all"/>
      <rect className="radar-history-anchor" x={x} y={topo} width="1" height="1" fill="transparent" pointerEvents="none"/>
    </g>
    {ativo&&createPortal(<div ref={caixa} className="radar-category-tooltip" role="tooltip" style={{left:pos?.x??-9999,top:pos?.y??-9999,visibility:pos?"visible":"hidden"}}>
      <div className="radar-category-tooltip-heading"><strong>{exibirPeriodo(periodo)}</strong></div>
      <div className="radar-category-tooltip-rows">{itens.map((item,i)=><div className="radar-category-tooltip-row" key={i}><i style={{backgroundColor:item.cor}} aria-hidden="true"/><span>{item.serie}</span><b>{item.valor}</b></div>)}</div>
    </div>,document.body)}
  </>;
}
function GraficoComRolagem({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return <>
    <p className="radar-svg-hint">Deslize para ver o gráfico completo.</p>
    <div className="radar-svg-scroll" role="region" aria-label={rotulo} tabIndex={0}>
      {children}
    </div>
  </>;
}

function HistoricoIndicador({dados,formatar,comparativoRaca=false,principal=false,temTotal=true,compacto=false,individualInicial=false,avisarTotal=true,patrulha=false}:{dados:DadoEixo01[];formatar:(d:DadoEixo01)=>string;comparativoRaca?:boolean;principal?:boolean;temTotal?:boolean;compacto?:boolean;individualInicial?:boolean;avisarTotal?:boolean;patrulha?:boolean}) {
  const [chaveAtiva,setChaveAtiva] = useState<string|null>(null);
  const series = Array.from(dados.reduce((grupos,d) => {
    const key=chaveSerieHistorica(d);
    if (!grupos.has(key)) grupos.set(key,[]);
    grupos.get(key)!.push(d);
    return grupos;
  },new Map<string,DadoEixo01[]>()).entries())
    .map(([chave,registros]) => {
      const porPeriodo=new Map<string,DadoEixo01>();
      for (const d of registros) {
        const periodo=d.periodo.trim();
        if (!periodo) continue;
        const anterior=porPeriodo.get(periodo);
        if (!anterior || String(d.atualizado_em??"")>String(anterior.atualizado_em??"")) porPeriodo.set(periodo,d);
      }
      const valores=Array.from(porPeriodo.values()).sort((a,b)=>
        ordenarPeriodo(a.periodo)-ordenarPeriodo(b.periodo) || a.periodo.localeCompare(b.periodo,"pt-BR",{numeric:true}));
      const exemplo=registros[0];
      const nome=patrulha?(zonaPatrulha(exemplo)??"Total de atendimentos"):comparativoRaca?exemplo.categoria_recorte:(compacto&&legendaGenero(exemplo)?legendaGenero(exemplo)!:([exemplo.territorio.trim(),exemplo.categoria_recorte,exemplo.serie_subrecorte,exemplo.metrica]
        .map(x=>String(x??"").trim()).filter(Boolean).join(" · ") || "Total"));
      return {chave,nome,valores};
    }).filter(item=>item.valores.length>=2)
    .sort((a,b)=>comparativoRaca?(["Mulheres","Brancas","Negras"].indexOf(a.nome)-["Mulheres","Brancas","Negras"].indexOf(b.nome)):a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}));
  if(compacto){const repetidos=new Set(series.filter(a=>series.filter(b=>a.nome===b.nome).length>1).map(a=>a.nome));for(const serie of series){if(repetidos.has(serie.nome)){const d=serie.valores[0];serie.nome=[d.territorio.trim(),d.categoria_recorte,d.serie_subrecorte,d.metrica].filter(Boolean).join(" · ")||"Total";}}}
  const escolhida=principal?undefined:chaveAtiva===null&&individualInicial?(series.find(s=>s.nome==="Mulheres")??series[0]):series.find(s=>s.chave===chaveAtiva);
  if (!series.length) return <p className="radar-history-empty">Não há dois períodos comparáveis para construir uma evolução histórica deste recorte.</p>;
  const visiveis=escolhida?[escolhida]:series;
  // Séries com métricas ou unidades diferentes não compartilham o mesmo eixo.
  const paineis=new Map<string,typeof series>();
  for(const serie of visiveis){
    const d=serie.valores[0];
    const chave=JSON.stringify([d.metrica?.trim(),d.unidade_dado?.trim(),d.tipo_valor?.trim(),ehPercentual(d)]);
    if(!paineis.has(chave)) paineis.set(chave,[]);
    paineis.get(chave)!.push(serie);
  }
  const cores=coresPorCategoria(series.map(s=>s.nome));
  const cor=(chave:string)=>{const nome=series.find(s=>s.chave===chave)?.nome;return comparativoRaca?(nome==="Mulheres"?"#13335A":nome==="Brancas"?"#6D2DAD":"#42B9EB"):cores[series.findIndex(s=>s.chave===chave)%cores.length];};
  return <div className="radar-history-view">
    {!principal&&<><div className="radar-history-filter">
      <label htmlFor="radar-history-series">Recorte da série histórica</label>
      <select id="radar-history-series" value={escolhida?.chave??""} onChange={e=>setChaveAtiva(e.target.value)}>
        <option value="">Todos os recortes</option>
        {series.map(serie=><option key={serie.chave} value={serie.chave}>{serie.nome}</option>)}
      </select>
    </div>
    <p className="radar-history-note">{escolhida?"Visualização individual do recorte selecionado.":"Comparação de todos os recortes com histórico disponível. Selecione um recorte para visualizar individualmente."}</p></>}
    {comparativoRaca&&!principal&&!temTotal&&avisarTotal&&<p className="radar-history-note">A série geral de mulheres ainda não está disponível nos dados publicados para este indicador.</p>}
    {Array.from(paineis.entries()).map(([chave,grupo])=>{
      const dadosPainel=grupo.flatMap(s=>s.valores);
      const periodos=Array.from(new Set(dadosPainel.map(d=>d.periodo.trim()))).sort((a,b)=>ordenarPeriodo(a)-ordenarPeriodo(b)||a.localeCompare(b,"pt-BR",{numeric:true}));
      const {piso,teto,marcas,formatar:numeroEixo}=escalaLinhas(dadosPainel.map(valorExibicao),dadosPainel.every(ehPercentual));
      const x=(i:number)=>78+(periodos.length===1?.5:i/(periodos.length-1))*748;
      const y=(v:number)=>272-(v-piso)/(teto-piso)*220;
      const intervalo=Math.max(1,Math.ceil(periodos.length/8));
      const unidade=[dadosPainel[0].metrica,dadosPainel[0].unidade_dado].filter(Boolean).join(" · ");
      return <div className="radar-history-figure" key={chave}>
        {paineis.size>1&&<strong>{unidade||"Valores"}</strong>}
        <div className="radar-view-legend" style={{display:"flex",flexWrap:"wrap",gap:12}}>
          {grupo.map(s=>principal?<span key={s.chave} className="radar-grouped-legend"><i aria-hidden="true" style={{background:cor(s.chave)}}/>{s.nome}</span>:<button type="button" key={s.chave} onClick={()=>setChaveAtiva(escolhida?"":s.chave)} style={{display:"inline-flex",alignItems:"center",gap:6,border:0,background:"transparent",color:"inherit",cursor:"pointer",font:"inherit"}} title={escolhida?"Mostrar todos os recortes":"Ver recorte individual"}><i aria-hidden="true" style={{width:10,height:10,borderRadius:"50%",background:cor(s.chave)}}/>{s.nome}</button>)}
        </div>
        <GraficoComRolagem rotulo="Gráfico da evolução histórica">
          <svg viewBox="0 0 900 335" role="group" aria-label={escolhida?"Evolução histórica: "+escolhida.nome:"Evolução histórica dos recortes"} preserveAspectRatio="xMidYMid meet">
            {marcas.map((v,i)=><g key={i}><line x1="78" x2="826" y1={y(v)} y2={y(v)} stroke="#e8dfee" strokeWidth="1.5"/><text x="68" y={y(v)+4} textAnchor="end" fontSize="12" fill="#52627b">{numeroEixo(v)}</text></g>)}
            {periodos.map((p,i)=>(i%intervalo===0||i===periodos.length-1)&&<text key={p} x={x(i)} y="307" textAnchor="middle" fontSize="12" fill="#293b60">{exibirPeriodo(p)}</text>)}
            {grupo.map(s=>{
              const porPeriodo=new Map(s.valores.map(d=>[d.periodo.trim(),d]));
              const trechos:string[][]=[];let atual:string[]=[];
              periodos.forEach((p,i)=>{const d=porPeriodo.get(p);if(d)atual.push(x(i)+","+y(valorExibicao(d)));else if(atual.length){trechos.push(atual);atual=[];}});
              if(atual.length)trechos.push(atual);
              return <g key={s.chave}>
                {trechos.filter(t=>t.length>1).map((t,i)=><polyline key={i} points={t.join(" ")} fill="none" stroke={cor(s.chave)} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}
                {s.valores.map(d=><circle key={d.periodo} cx={x(periodos.indexOf(d.periodo.trim()))} cy={y(valorExibicao(d))} r="5" fill={cor(s.chave)} stroke="#fff" strokeWidth="1.5" aria-hidden="true"/>)}
              </g>;
            })}
            {periodos.map((p,i)=>{
              const itens=grupo.flatMap(serie=>{
                const d=serie.valores.find(d=>d.periodo.trim()===p);
                return d?[{serie:serie.nome,cor:cor(serie.chave),periodo:exibirPeriodo(p),valor:formatar(d),y:y(valorExibicao(d))}]:[];
              });
              const esquerda=i===0?65:(x(i-1)+x(i))/2;
              const direita=i===periodos.length-1?839:(x(i)+x(i+1))/2;
              return <FaixaTooltipHistorico key={p} periodo={p} x={x(i)} esquerda={esquerda} direita={direita} topo={Math.min(272,...itens.map(item=>item.y))} itens={itens}/>;
            })}
          </svg>
        </GraficoComRolagem>
      </div>;
    })}
    {escolhida&&<div className="radar-history-values" aria-label="Valores da série histórica">
      {escolhida.valores.map((d,i)=>{const anterior=i>0?valorExibicao(escolhida.valores[i-1]):0;const variacao=anterior!==0?(valorExibicao(d)/anterior-1)*100:null;return <div key={d.periodo}><small>{exibirPeriodo(d.periodo)}</small><strong>{formatar(d)}</strong>{variacao!==null&&<span>{variacao>=0?"+":""}{variacao.toLocaleString("pt-BR",{maximumFractionDigits:2})}% em relação ao período anterior</span>}</div>;})}
    </div>}
  </div>;
}

// Células numéricas e rótulos de linha são dimensões distintas.
function numeroCelulaTabela(d:DadoEixo01):boolean{
  // Nas tabelas de texto, não interpretar como número um zero introduzido pela importação de uma célula vazia.
  if(d.texto?.trim()&&Number(d.valor)===0&&!d.metrica?.trim()&&!d.unidade_dado?.trim()&&!d.tipo_valor?.trim())return false;
  return d.tipo_valor?.trim().toLowerCase()!=="texto"&&String(d.valor??"").trim()!==""&&Number.isFinite(Number(d.valor));
}
function valorCelulaTabela(d:DadoEixo01,formatar:(d:DadoEixo01)=>string,usarCategoria=true):string{
  if(numeroCelulaTabela(d))return formatar(d);
  const texto=d.texto?.trim();
  if(texto)return texto;
  return usarCategoria&&(!d.tipo_valor?.trim()||d.tipo_valor.trim().toLowerCase()==="texto")?d.categoria_recorte.trim():"";
}
// Exibição de registros sem inventar coordenadas quando não há uma matriz válida.
function TabelaRegistros({dados,formatar}:{dados:DadoEixo01[];formatar:(d:DadoEixo01)=>string}){
  const colunas:{nome:string;obter:(d:DadoEixo01)=>string}[]=[
    {nome:"Período",obter:d=>d.periodo?exibirPeriodo(d.periodo):""},
    {nome:"Território",obter:d=>d.territorio??""},
    {nome:"Categoria",obter:d=>d.categoria_recorte??""},
    {nome:"Série",obter:d=>d.serie_subrecorte??""},
    {nome:"Métrica",obter:d=>d.metrica??""}
  ];
  const visiveis=colunas.filter(c=>dados.some(d=>c.obter(d).trim()!==""));
  const ordenados=[...dados].sort((a,b)=>ordenarPeriodo(b.periodo)-ordenarPeriodo(a.periodo)||a.categoria_recorte.localeCompare(b.categoria_recorte,"pt-BR",{numeric:true}));
  if(!ordenados.length)return <div className="radar-chart-empty"><p>Dados ainda não disponíveis.</p></div>;
  return <div className="radar-data-table-wrap radar-table-standalone">
    <table><thead><tr>{visiveis.map(c=><th scope="col" key={c.nome}>{c.nome}</th>)}<th scope="col">Valor</th></tr></thead>
      <tbody>{ordenados.map((d,i)=><tr key={i}>{visiveis.map(c=><td key={c.nome}>{c.obter(d)||"—"}</td>)}<td>{valorCelulaTabela(d,formatar,false)||"—"}</td></tr>)}</tbody>
    </table>
  </div>;
}
// Para séries numéricas sem coordenadas, uma matriz por período é possível
// somente quando as dimensões restantes são constantes e as células são únicas.
function montarTabelaPorPeriodo(dados:DadoEixo01[],formatar:(d:DadoEixo01)=>string){
  if(!dados.length||dados.some(d=>!numeroCelulaTabela(d)||!d.periodo.trim()||!d.serie_subrecorte.trim()))return null;
  const assinatura=new Set(dados.map(d=>JSON.stringify([d.territorio,d.categoria_recorte,d.metrica??"",d.unidade_dado??"",d.tipo_valor??"",d.escala??""])));
  if(assinatura.size!==1)return null;
  const series=[...new Set(dados.map(d=>d.serie_subrecorte.trim()))];
  const periodos=[...new Set(dados.map(d=>d.periodo.trim()))].sort((a,b)=>ordenarPeriodo(a)-ordenarPeriodo(b)||a.localeCompare(b,"pt-BR",{numeric:true}));
  if(series.length<2||periodos.length<2)return null;
  const celulas=new Map<string,DadoEixo01>();
  for(const d of dados){
    const k=JSON.stringify([d.periodo.trim(),d.serie_subrecorte.trim()]);
    if(celulas.has(k))return null;
    celulas.set(k,d);
  }
  return {validos:dados.length,conflito:false,cabecalhos:["Período",...series],linhas:periodos.map(p=>{
    const registros=series.map(serie=>celulas.get(JSON.stringify([p,serie])));
    return {valores:[exibirPeriodo(p),...registros.map(d=>d?formatar(d):"")],numeros:[null,...registros.map(d=>d?valorExibicao(d):null)]};
  })};
}
function montarTabelaIndicador(dados:DadoEixo01[],formatar:(d:DadoEixo01)=>string){
  const validos=dados.filter(d=>Number.isSafeInteger(d.linha_tabela)&&Number(d.linha_tabela)>0&&Number.isSafeInteger(d.coluna_tabela)&&Number(d.coluna_tabela)>0);
  const colunas=new Map<number,string>();
  const grupos=new Map<string,{periodo:string;territorio:string;linha:number;celulas:Map<number,DadoEixo01>}>();
  let conflito=validos.length!==dados.length;
  for(const d of validos){
    const coluna=Number(d.coluna_tabela),linha=Number(d.linha_tabela),nome=d.serie_subrecorte.trim();
    if(!nome||(colunas.has(coluna)&&colunas.get(coluna)!==nome))conflito=true;
    colunas.set(coluna,nome);
    const chave=JSON.stringify([d.periodo,d.territorio,linha]);
    if(!grupos.has(chave))grupos.set(chave,{periodo:d.periodo,territorio:d.territorio,linha,celulas:new Map()});
    const celulas=grupos.get(chave)!.celulas;
    if(celulas.has(coluna))conflito=true;
    celulas.set(coluna,d);
  }
  const gruposOrdenados=[...grupos.values()].sort((a,b)=>ordenarPeriodo(a.periodo)-ordenarPeriodo(b.periodo)||a.periodo.localeCompare(b.periodo,"pt-BR")||a.territorio.localeCompare(b.territorio,"pt-BR")||a.linha-b.linha);
  const ids=[...colunas.keys()].sort((a,b)=>a-b);
  // Só infere rótulos de linha se a categoria for estável dentro de cada linha
  // numérica e variar entre linhas. Uma coluna textual já existente tem prioridade.
  const rotulos=gruposOrdenados.map(g=>{
    const numericos=[...g.celulas.values()].filter(numeroCelulaTabela);
    const nomes=[...new Set(numericos.map(d=>d.categoria_recorte.trim()))];
    return nomes.length===1?nomes[0]:"";
  });
  const rotulosConsistentes=rotulos.every(Boolean)&&new Set(rotulos).size>1;
  const colunaRotuloExistente=rotulosConsistentes&&ids.some(id=>gruposOrdenados.every((g,i)=>{
    const d=g.celulas.get(id);
    return !!d&&!numeroCelulaTabela(d)&&valorCelulaTabela(d,formatar)===rotulos[i];
  }));
  const adicionarRotulo=rotulosConsistentes&&!colunaRotuloExistente;
  const nomeRotulo=dados[0]?.id_indicador==="6.4.5"||rotulos.every(r=>/^\d{3}\s+\D/.test(r))?"Região Administrativa":"Categoria / recorte";
  const mostrarPeriodo=new Set(validos.map(d=>d.periodo)).size>1;
  const mostrarTerritorio=new Set(validos.map(d=>d.territorio)).size>1;
  const cabecalhos=[...(mostrarPeriodo?["Período"]:[]),...(mostrarTerritorio?["Território"]:[]),...(adicionarRotulo?[nomeRotulo]:[]),...ids.map(id=>colunas.get(id)!)];
  const linhas=gruposOrdenados.map((g,i)=>{
    const prefixo=[...(mostrarPeriodo?[exibirPeriodo(g.periodo)]:[]),...(mostrarTerritorio?[g.territorio]:[]),...(adicionarRotulo?[rotulos[i]]:[])];
    const valores=ids.map(id=>{
      const d=g.celulas.get(id);
      return d?valorCelulaTabela(d,formatar,!adicionarRotulo||d.categoria_recorte.trim()!==rotulos[i]):"";
    });
    const numeros=[...prefixo.map(()=>null),...ids.map(id=>{const d=g.celulas.get(id);return d&&numeroCelulaTabela(d)?valorExibicao(d):null;})];
    return {valores:[...prefixo,...valores],numeros};
  });
  return {validos:validos.length,conflito,cabecalhos,linhas};
}

// As visualizações são geradas pelos registros da tabela de dados do eixo, não por constantes no front-end.
function TabelaIndicador({ dados, formatar }: { dados: DadoEixo01[]; formatar: (d: DadoEixo01) => string }) {
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<{ coluna: number; sentido: number } | null>(null);
  const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const matriz=montarTabelaIndicador(dados,formatar);
  const temCoordenadas=dados.some(d=>(d.linha_tabela??0)>0||(d.coluna_tabela??0)>0);
  const modelo=temCoordenadas?matriz:(montarTabelaPorPeriodo(dados,formatar)??matriz);
  if(!temCoordenadas&&!modelo.validos)return <TabelaRegistros dados={dados} formatar={formatar}/>;
  if(!modelo.validos||modelo.conflito)return <div>
    <p className="radar-data-notice">{!modelo.validos?"A disposição matricial não foi informada (linha_tabela e coluna_tabela).":"A disposição matricial contém coordenadas ausentes, duplicadas ou cabeçalhos inconsistentes."} Os registros publicados são apresentados abaixo sem reorganização das células.</p>
    <TabelaRegistros dados={dados} formatar={formatar}/>
  </div>;
  const cabecalhos=modelo.cabecalhos;
  const filtradas=modelo.linhas.filter(r=>normalizar(r.valores.join(" ")).includes(normalizar(busca)));
  if(ordem)filtradas.sort((a,b)=>{
    const x=a.numeros[ordem.coluna],y=b.numeros[ordem.coluna];
    return ordem.sentido*(x!==null&&y!==null?x-y:a.valores[ordem.coluna].localeCompare(b.valores[ordem.coluna],"pt-BR",{numeric:true}));
  });
  const linhas=filtradas.map(r=>r.valores);
  return <div style={{width:"100%",minWidth:0}}>
    <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",marginBottom:12}}>
      <input aria-label="Pesquisar na tabela" placeholder="Pesquisar na tabela" value={busca} onChange={e=>setBusca(e.target.value)} style={{flex:1,minWidth:160,padding:10,border:"1px solid #d5cce0",borderRadius:8}} />
    </div>
    <div className="radar-data-table-wrap radar-table-standalone" style={{overflowX:"auto",maxWidth:"100%"}}>
      <table><thead><tr>{cabecalhos.map((c,i)=><th key={i} aria-sort={ordem?.coluna===i?(ordem.sentido===1?"ascending":"descending"):"none"}><button type="button" onClick={()=>{setOrdem(o=>({coluna:i,sentido:o?.coluna===i?-o.sentido:1}));}} style={{background:"none",border:0,color:"inherit",font:"inherit",cursor:"pointer",textAlign:"left"}}>{c} {ordem?.coluna===i?(ordem.sentido===1?"↑":"↓"):"↕"}</button></th>)}</tr></thead>
      <tbody>{linhas.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j} style={{whiteSpace:"pre-line",overflowWrap:"anywhere"}}>{v || "—"}</td>)}</tr>)}</tbody></table>
    </div>
    {!linhas.length && <p>Nenhum registro encontrado.</p>}
    <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",justifyContent:"flex-end",marginTop:12}}>
      <span role="status">{linhas.length === modelo.linhas.length ? `${linhas.length} ${linhas.length===1?"registro":"registros"}` : `${linhas.length} de ${modelo.linhas.length} registros`}</span>
    </div>
  </div>;
}

function formatarDadoIndicador(d: DadoEixo01): string {
  const moeda = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    const n = Number(d.valor);
    if (d.tipo_valor === "moeda" || d.unidade_dado === "R$") return moeda(n);
    if (ehPercentual(d)) return percentualExibicao(valorExibicao(d));
    if (/100\s*mil/i.test(d.unidade_dado ?? "") || /taxa/i.test(d.metrica ?? "")) return n.toLocaleString("pt-BR", {maximumFractionDigits: 5});
    if (d.unidade_dado === "posição") return `${n}º`;
    return n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

// O dicionário é a autoridade sobre o tipo da visualização principal.
function tipoVisualizacaoDicionario(valor?:string):string{
  const t=(valor??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[\s-]+/g,"_");
  if(["card","cards","card_numerico","cards_numericos","card_de_numero","cards_de_numeros"].includes(t))return "cards";
  if(["texto","card_texto","cards_texto","card_de_texto","cards_de_texto","texto_card","textual"].includes(t))return "texto";
  if(["barras_verticais","barra_vertical","barras_vertical","vertical","colunas","coluna","grafico_de_barras_verticais"].includes(t))return "barras";
  if(["barras_horizontais","barra_horizontal","barras_horizontal","horizontal","grafico_de_barras_horizontais"].includes(t))return "barras_horizontais";
  return t;
}
// O catálogo continua prioritário, exceto pelas correções de tipo explicitamente
// solicitadas na revisão editorial. Remover a exceção quando o dicionário for atualizado.
function tipoIndicador(indicador:Indicador & {tipo_visualizacao?:string}):string{
  const tipo=tipoVisualizacaoDicionario(indicador.tipo_visualizacao);
  if(tipo==="tabela")return tipo;
  return TEXTOS_REVISAO[indicador.indicador_id]&&tipo!=="texto"&&tipo!=="cards"?"texto":tipo;
}
function ehCard(tipo:string):boolean{return tipo==="texto"||tipo==="cards";}
function dadoNumericoCard(d:DadoEixo01):boolean{
  return d.tipo_valor?.trim().toLowerCase()!=="texto"&&String(d.valor??"").trim()!==""&&Number.isFinite(Number(d.valor));
}
function conteudoCards(indicador:Indicador,dados:DadoEixo01[]){
  const editorial=["11.1.3","10.2.1"].includes(indicador.indicador_id);
  const textos=dados.filter(d=>d.texto?.trim()&&(!editorial||(d.texto.trim().length>100&&!/^observa[cç][õo]es\s*\|/i.test(d.texto.trim()))));
  if(textos.length)return textos;
  const revisao=TEXTOS_REVISAO[indicador.indicador_id];
  if(!revisao)return [];
  return [{id_indicador:indicador.indicador_id,periodo:"",territorio:"",categoria_recorte:"",serie_subrecorte:"",valor:"",publicar:"SIM",tipo_valor:"texto",texto:revisao.texto} as DadoEixo01];
}
function separarCardsTextuais(texto:string,id:string):{titulo:string;texto:string}[]{
  const titulos=id==="8.7.2"?["Mulheres do Rio - Edição Estácio","Mulheres Bilíngues","Mulheres na Culinária","Mulheres Trans de Negócios","Mulheres.TECH","Elas na Indústria","Elas no Comércio","Migrantes e Refugiadas"]:id==="8.7.3"?["Bolsa Auxílio","Auxílio-Passagem"]:[];
  if(!titulos.length)return [{titulo:"",texto}];
  const partes:{titulo:string;texto:string}[]=[];
  let atual={titulo:"",texto:""};
  for(const linha of texto.split(/\r?\n/)){
    const titulo=titulos.find(t=>linha.trim().startsWith(t+":"));
    if(titulo){
      if(atual.texto.trim())partes.push({...atual,texto:atual.texto.trim()});
      atual={titulo,texto:linha.trim().slice(titulo.length+1).trim()};
    }else atual.texto+=(atual.texto?"\n":"")+linha;
  }
  if(atual.texto.trim())partes.push({...atual,texto:atual.texto.trim()});
  return partes;
}
// 11.1.3: duas tabelas independentes, como na edição oficial de 2025.
// Nunca somar certificados e barracas, nem calcular um total territorial ausente.
type LinhaBaianas={nome:string;valor:number};
const BAIANAS_FONTE_2025="https://mulher.prefeitura.rio/wp-content/uploads/sites/41/2026/03/MMC2025_VFRGB.pdf#page=259";
function tabelasBaianas(dados:DadoEixo01[]){
  const norm=(v:string|undefined)=>(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const defs=[
    {titulo:"Certificados emitidos",coluna:"Ano",tipo:"certificados",referencia:[{nome:"2024",valor:24},{nome:"2025",valor:10},{nome:"Total",valor:34}]},
    {titulo:"Barracas de acarajé mapeadas",coluna:"Região da cidade",tipo:"barracas",referencia:[{nome:"Centro e Pequena África",valor:3},{nome:"Zona Norte",valor:6},{nome:"Zona Oeste",valor:9},{nome:"Total",valor:29}]}
  ];
  return defs.map(def=>{
    const candidatos=dados.filter(d=>norm([d.serie_subrecorte,d.metrica,d.unidade_dado].filter(Boolean).join(" ")).includes(def.tipo));
    const linhas=new Map<string,LinhaBaianas>();
    const conflitos=new Set<string>();
    for(const d of candidatos){
      if(!dadoNumericoCard(d)||!Number.isSafeInteger(Number(d.valor))||Number(d.valor)<0)continue;
      const categoria=d.categoria_recorte.trim();
      const nome=/^total(?: geral)?$/i.test(categoria)?"Total":categoria||(def.tipo==="certificados"?d.periodo.trim():d.territorio.trim());
      if(!nome)continue;
      const k=norm(nome);
      if(linhas.has(k)&&linhas.get(k)?.valor!==Number(d.valor))conflitos.add(k);
      else linhas.set(k,{nome,valor:Number(d.valor)});
    }
    for(const k of conflitos)linhas.delete(k);
    const referencia=linhas.size===0&&conflitos.size===0;
    const itens=referencia?def.referencia:[...linhas.values()].sort((a,b)=>a.nome==="Total"?1:b.nome==="Total"?-1:a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}));
    const total=itens.find(l=>l.nome==="Total")?.valor;
    const soma=itens.filter(l=>l.nome!=="Total").reduce((n,l)=>n+l.valor,0);
    return {...def,itens,referencia,conflitos:conflitos.size,total,soma};
  });
}
function TabelasBaianas({dados}:{dados:DadoEixo01[]}){
  return <div className="radar-editorial-grid radar-baianas-grid">
    {tabelasBaianas(dados).map(t=><article key={t.tipo} className="radar-editorial-card">
      <h4>{t.titulo}</h4>
      <div className="radar-data-table-wrap"><table className="radar-baianas-table">
        <thead><tr><th scope="col">{t.coluna}</th><th scope="col">Número absoluto</th></tr></thead>
        <tbody>{t.itens.map(l=><tr key={l.nome} className={l.nome==="Total"?"is-total":""}><th scope="row">{l.nome}</th><td>{l.valor.toLocaleString("pt-BR")}</td></tr>)}</tbody>
      </table></div>
      {t.conflitos>0&&<p className="radar-history-note">Há registros divergentes; os valores conflitantes não foram apresentados.</p>}
      {t.total!==undefined&&t.soma!==t.total&&<p className="radar-history-note">O total informado pela fonte é {t.total.toLocaleString("pt-BR")}. As linhas detalhadas somam {t.soma.toLocaleString("pt-BR")}; a diferença não foi distribuída entre as categorias.</p>}
      <p className="radar-history-note">{t.referencia?<a href={BAIANAS_FONTE_2025} target="_blank" rel="noopener noreferrer">Fonte: Mapa da Mulher Carioca 2025, p. 259 (SMC).</a>:"Fonte: dados publicados do indicador."}</p>
    </article>)}
  </div>;
}

function CardsIndicador({indicador,dados,tipo}:{indicador:Indicador;dados:DadoEixo01[];tipo:string}){
  const registros=[...dados].sort((a,b)=>(a.ordem??0)-(b.ordem??0));
  const textos=conteudoCards(indicador,registros);
  const baianas=indicador.indicador_id==="11.1.3";
  const numeros=tipo==="cards"&&!baianas?registros.filter(dadoNumericoCard):[];
  const vistos=new Set<string>();
  const narrativas=textos.flatMap(d=>{
    // A descrição de uma métrica já aparece no seu card numérico.
    if(numeros.includes(d))return [];
    const texto=d.texto?.trim()??"";
    const chave=JSON.stringify([d.categoria_recorte,d.serie_subrecorte,d.periodo,d.territorio,texto]);
    if(!texto||vistos.has(chave))return [];
    vistos.add(chave);
    return separarCardsTextuais(texto,indicador.indicador_id).map(parte=>({...parte,titulo:parte.titulo||d.categoria_recorte||d.serie_subrecorte||"",periodo:d.periodo,territorio:d.territorio}));
  });
  if(!baianas&&!narrativas.length&&!numeros.length)return <div className="radar-chart-empty"><p>Conteúdo ainda não disponível para este indicador.</p></div>;
  const paragrafos=(t:string)=>t.trim().split(/\r?\n\s*\r?\n/).filter(p=>p.trim()).map((p,i)=><p key={i}><TextoFormatado texto={p.trim()} /></p>);
  return <div className="radar-editorial-content">
    {narrativas.length>0&&<div className={"radar-editorial-grid"+(narrativas.length===1?" is-single":"")}>
      {narrativas.map((n,i)=><article className="radar-editorial-card" key={i}>
        {(n.periodo||n.territorio)&&<span className="radar-editorial-meta">{[n.periodo?exibirPeriodo(n.periodo):"",n.territorio].filter(Boolean).join(" · ")}</span>}
        {n.titulo&&<h4>{n.titulo}</h4>}
        <div className="radar-editorial-paragraphs">{paragrafos(n.texto)}</div>
      </article>)}
    </div>}
    {baianas&&<TabelasBaianas dados={registros}/>}
    {TEXTOS_REVISAO[indicador.indicador_id]?.fonte&&<p className="radar-history-note"><a href={TEXTOS_REVISAO[indicador.indicador_id].fonte} target="_blank" rel="noopener noreferrer">{TEXTOS_REVISAO[indicador.indicador_id].rotuloFonte||"Consultar fonte institucional"}</a></p>}
    {numeros.length>0&&<div className="radar-world-grid">
      {numeros.map((d,i)=>{
        const titulo = d.categoria_recorte?.trim() || d.serie_subrecorte?.trim() || d.metrica?.trim();
        return <article className="radar-world-card" key={i}>
          {(d.periodo||d.territorio)&&<span className="radar-world-card-label">{[d.periodo?exibirPeriodo(d.periodo):"",d.territorio].filter(Boolean).join(" · ")}</span>}
          <strong>{formatarDadoIndicador(d)}</strong>
          {titulo && <h4>{titulo}</h4>}
          {d.texto?.trim()&&<div className="radar-editorial-paragraphs">{paragrafos(d.texto)}</div>}
        </article>;
      })}
    </div>}
  </div>;
}

function orientacaoBarrasAnual(tipo:string):"vertical"|"horizontal"|null{
  if(["barras","barras_uf","barras_populacao"].includes(tipo))return "vertical";
  if(tipo==="barras_horizontais")return "horizontal";
  return null;
}

const INDICADORES_COMPARACAO_ANUAL = new Set(["2.5.1","2.5.2","2.5.3","2.5.6","2.6.1","2.6.2","2.6.3","2.6.4","2.6.5","2.6.6","2.6.7","2.6.8"]);
function prepararComparacaoAnual(dados:DadoEixo01[]){
  const paineis=new Map<string,{nome:string;grupos:Map<string,{nome:string;periodos:Map<string,DadoEixo01>}>}>();
  const conflitos=new Set<string>();
  for(const d of dados){
    if(d.tipo_valor==="texto"||!d.periodo.trim()||String(d.valor).trim()===""||!Number.isFinite(Number(d.valor)))continue;
    const chavePainel=JSON.stringify([d.metrica?.trim()??"",d.unidade_dado?.trim()??"",d.tipo_valor?.trim()??"",ehPercentual(d)]);
    const nomePainel=[d.metrica,d.unidade_dado].filter(Boolean).join(" · ");
    if(!paineis.has(chavePainel))paineis.set(chavePainel,{nome:nomePainel,grupos:new Map()});
    const grupos=paineis.get(chavePainel)!.grupos;
    const chaveGrupo=JSON.stringify([d.territorio.trim(),d.categoria_recorte.trim(),d.serie_subrecorte.trim()]);
    const rotulos=d.id_indicador==="2.6.6"
      ? [d.territorio.trim(),d.serie_subrecorte.trim(),d.categoria_recorte.trim()]
      : [d.territorio.trim(),d.categoria_recorte.trim(),d.serie_subrecorte.trim()];
    const nome=rotulos.filter((v,i,arr)=>!!v&&arr.indexOf(v)===i).join(" · ")||"Total";
    if(!grupos.has(chaveGrupo))grupos.set(chaveGrupo,{nome,periodos:new Map()});
    const periodos=grupos.get(chaveGrupo)!.periodos;
    const periodo=d.periodo.trim();
    const anterior=periodos.get(periodo);
    const chave=JSON.stringify([chavePainel,chaveGrupo,periodo]);
    if(anterior&&valorExibicao(anterior)!==valorExibicao(d)){conflitos.add(chave);continue;}
    if(!anterior)periodos.set(periodo,d);
  }
  for(const chave of conflitos){
    const [painel,grupo,periodo]=JSON.parse(chave) as string[];
    paineis.get(painel)?.grupos.get(grupo)?.periodos.delete(periodo);
  }
  return {paineis:[...paineis.values()],conflitos:conflitos.size};
}
function ComparacaoAnual({dados,titulo,orientacao,mensal=false}:{dados:DadoEixo01[];titulo:string;orientacao:"vertical"|"horizontal";mensal?:boolean}){
  const {paineis,conflitos}=prepararComparacaoAnual(dados);
  const periodos=[...new Set(dados.filter(d=>String(d.valor).trim()!==""&&Number.isFinite(Number(d.valor))).map(d=>d.periodo.trim()).filter(Boolean))].sort((a,b)=>ordenarPeriodo(a)-ordenarPeriodo(b)||a.localeCompare(b,"pt-BR",{numeric:true}));
  const rotuloPeriodo = (p: string) => {
    const mes = mensal ? identificarMes(p) : null;
    return mes ? MESES_CURTOS[mes.mes - 1] : exibirPeriodo(p);
  };
  const cores=coresPorCategoria(periodos);
  const cor=(p:string)=>cores[periodos.indexOf(p)]??"#6D2DAD";
  if(!paineis.length)return <p className="radar-history-empty">Não há dados numéricos publicados para este indicador.</p>;
  if(orientacao==="vertical")return <div className="radar-grouped-root radar-annual-vertical" role="region" aria-label={titulo}>
    {!mensal && <div className="radar-view-legend">{periodos.map(p=><span key={p} className="radar-grouped-legend"><i style={{background:cor(p)}} aria-hidden="true"/>{exibirPeriodo(p)}</span>)}</div>}
    {paineis.map((painel,i)=>{
      const grupos=[...painel.grupos.values()].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}));
      const linhas=grupos.flatMap(g=>[...g.periodos.values()]);
      if(!linhas.length)return <p key={i} className="radar-history-empty">Sem valores comparáveis publicados.</p>;
      const max=Math.max(0,...linhas.map(d=>valorExibicao(d)));
      const bruto=max>0?max/4:1;
      const potencia=10**Math.floor(Math.log10(bruto));
      const n=bruto/potencia;
      const teto=Math.max(max,(n<=1?1:n<=2?2:n<=5?5:10)*potencia*4);
      const formato=(v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:6})+(linhas.every(ehPercentual)?"%":"");
      // Uma coluna por ano no caso simples; com recortes, agrupa anos por região ou categoria.
      const simples=grupos.length===1;
      const colunas=simples?periodos.map(p=>({nome:rotuloPeriodo(p),anos:[p],valores:grupos[0].periodos})):grupos.map(g=>({nome:g.nome,anos:periodos,valores:g.periodos}));
      return <section key={i} className="radar-annual-panel">
        {mensal && !simples && <div className="radar-view-legend">{periodos.map(p => <span key={p} className="radar-grouped-legend"><i style={{background:cor(p)}} aria-hidden="true"/>{rotuloPeriodo(p)}</span>)}</div>}
        {paineis.length>1&&<strong>{painel.nome||"Valores"}</strong>}
        <div className="radar-grouped-scroll" tabIndex={0} role="region" aria-label={mensal ? "Atendimentos por mês em colunas" : "Comparação anual em barras verticais"}>
          <div className="radar-grouped-chart" style={mensal ? {width: `max(100%, ${periodos.length * 44 + 64}px)`, maxWidth: "none"} : undefined}>
            <div className="radar-grouped-plot">
              {[0,1,2,3,4].map(t=><div className="radar-grouped-gridline" key={t} style={{bottom:`${t*25}%`}}><span>{formato(teto*t/4)}</span></div>)}
              <div className="radar-grouped-categories">
                {colunas.map((g,j)=>{
                  const itens=g.anos.flatMap(p=>{const d=g.valores.get(p);return d?[{serie:exibirPeriodo(p),cor:cor(p),periodo:"",valor:formatarDadoIndicador(d)}]:[];});
                  return <CategoriaComTooltip key={j} rotulo={g.nome} itens={itens}>
                    <div className="radar-grouped-bars">
                      {g.anos.map(p=>{const d=g.valores.get(p);return <div className="radar-grouped-bar-slot radar-annual-slot" key={p}>
                        {d&&<div className="radar-grouped-bar" style={{height:`${Math.max(0,valorExibicao(d))/teto*100}%`,backgroundColor:cor(p),minHeight:valorExibicao(d)===0?0:undefined}}>
                          <span className="radar-annual-value">{formatarDadoIndicador(d)}</span>
                        </div>}
                      </div>;})}
                    </div>
                    <span className="radar-grouped-label">{g.nome}</span>
                  </CategoriaComTooltip>;
                })}
              </div>
            </div>
          </div>
        </div>
      </section>;
    })}
    {conflitos>0&&<p className="radar-data-notice">Alguns períodos têm registros divergentes no mesmo recorte. Esses valores não foram combinados.</p>}
  </div>;
  return <div className="radar-horizontal-chart radar-annual-chart" role="region" aria-label={titulo}>
    <div className="radar-view-legend">{periodos.map(p=><span key={p} className="radar-grouped-legend"><i style={{background:cor(p)}} aria-hidden="true"/>{exibirPeriodo(p)}</span>)}</div>
    {paineis.map((painel,i)=>{
      const grupos=[...painel.grupos.values()].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR",{numeric:true}));
      const linhas=grupos.flatMap(g=>[...g.periodos.values()]);
      const max=Math.max(1,...linhas.map(d=>Math.abs(valorExibicao(d))));
      const bruto=max/4;
      const potencia=10**Math.floor(Math.log10(bruto));
      const normalizado=bruto/potencia;
      const passo=(normalizado<=1?1:normalizado<=2?2:normalizado<=5?5:10)*potencia;
      const teto=Math.max(max,passo*4);
      return <section key={i} className="radar-annual-panel">
        {paineis.length>1&&<strong>{painel.nome||"Valores"}</strong>}
        <div className="radar-horizontal-axis" aria-hidden="true">{[0,1,2,3,4].map(t=><span key={t}>{(teto*t/4).toLocaleString("pt-BR",{maximumFractionDigits:2})}{linhas.length>0&&linhas.every(ehPercentual)?"%":""}</span>)}</div>
        {grupos.map((g,j)=><section className="radar-annual-group" key={j}>
          {grupos.length>1&&<h4>{g.nome}</h4>}
          {periodos.map(p=>{
            const d=g.periodos.get(p);
            return <div className="radar-horizontal-row" key={p}>
              <div className="radar-horizontal-meta"><span>{exibirPeriodo(p)}</span><strong>{d?formatarDadoIndicador(d):"Sem dado publicado"}</strong></div>
              <div className="radar-horizontal-track">
                {[0,1,2,3,4].map(t=><i key={t} className="radar-horizontal-gridline" style={{left:`${t*25}%`}}/>)}
                {d&&<BarraComTooltip className="radar-horizontal-bar" style={{width:`${Math.abs(valorExibicao(d))/teto*100}%`,backgroundColor:cor(p),minWidth:valorExibicao(d)===0?0:undefined}} cor={cor(p)} serie={exibirPeriodo(p)} categoria={g.nome} valor={formatarDadoIndicador(d)} ariaLabel={g.nome+", "+exibirPeriodo(p)+": "+formatarDadoIndicador(d)}/>}
              </div>
            </div>;
          })}
        </section>)}
      </section>;
    })}
    {conflitos>0&&<p className="radar-data-notice">Alguns períodos têm registros divergentes no mesmo recorte. Esses valores não foram combinados.</p>}
  </div>;
}

const ZONAS_PATRULHA=["Zona Norte","Zona Oeste","Zona Sudoeste","Zona Sul"];
function normalizarPatrulha(v:string|undefined):string{
  return (v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
}
function zonaPatrulha(d:DadoEixo01):string|undefined{
  const campos=[d.territorio,d.categoria_recorte,d.serie_subrecorte].map(normalizarPatrulha);
  return ZONAS_PATRULHA.find(z=>campos.includes(normalizarPatrulha(z)));
}
function prepararPatrulhaPorZona(dados:DadoEixo01[]){
  // Apenas contagens de atendimentos, nunca percentuais nem taxas.
  const validos=dados.filter(d=>!ehPercentual(d)&&!/\btaxa\b|media|razao/.test(normalizarPatrulha(d.metrica))&&
    String(d.valor).trim()!==""&&Number.isSafeInteger(Number(d.valor))&&Number(d.valor)>=0&&!!d.periodo.trim());
  const zonas=validos.filter(d=>!!zonaPatrulha(d));
  const periodos=[...new Set(validos.map(d=>d.periodo.trim()))];
  const assinatura=(d:DadoEixo01)=>JSON.stringify([d.categoria_recorte,d.serie_subrecorte,d.metrica,d.unidade_dado,d.tipo_valor,d.escala].map(v=>{
    const n=normalizarPatrulha(v);
    return ZONAS_PATRULHA.some(z=>normalizarPatrulha(z)===n)||/^(total(?: geral)?|geral|rio de janeiro|municipio do rio de janeiro)$/.test(n)?"":n;
  }));
  const assinaturas=new Set(zonas.map(assinatura));
  const municipal=(d:DadoEixo01)=>{
    if(zonaPatrulha(d))return false;
    return /^(?:total(?: geral)?|geral|rio de janeiro|municipio do rio de janeiro|cidade do rio de janeiro)$/.test(normalizarPatrulha(d.territorio))||
      (!normalizarPatrulha(d.territorio)&&[d.categoria_recorte,d.serie_subrecorte].some(v=>/^(?:total(?: geral)?|geral)$/.test(normalizarPatrulha(v))));
  };
  const totais:DadoEixo01[]=[];
  const calculados:string[]=[];
  const ausentes:string[]=[];
  for(const p of periodos){
    const recortes=zonas.filter(d=>d.periodo.trim()===p);
    const publicados=validos.filter(d=>d.periodo.trim()===p&&municipal(d)&&assinaturas.has(assinatura(d)));
    const candidatos=[...new Set(recortes.map(assinatura))];
    // Não soma métricas diferentes ou recortes incompatíveis.
    let base:DadoEixo01|undefined;
    let valor:number|undefined;
    if(publicados.length&&new Set(publicados.map(assinatura)).size===1&&new Set(publicados.map(d=>Number(d.valor))).size===1){
      base=publicados[0];valor=Number(base.valor);
    }else if(!publicados.length&&candidatos.length===1){
      const porZona=ZONAS_PATRULHA.map(z=>recortes.filter(d=>zonaPatrulha(d)===z));
      if(porZona.every(g=>g.length>0&&new Set(g.map(d=>Number(d.valor))).size===1)){
        const soma=porZona.reduce((n,g)=>n+Number(g[0].valor),0);
        if(Number.isSafeInteger(soma)){base=recortes[0];valor=soma;calculados.push(p);}
      }
    }
    if(base&&valor!==undefined)totais.push({...base,periodo:p,territorio:"Rio de Janeiro",categoria_recorte:"Total de atendimentos",serie_subrecorte:"",valor});
    else ausentes.push(p);
  }
  return {zonas,totais,calculados,ausentes};
}

function totalizarAtendimentosPorAno(dados: DadoEixo01[]): DadoEixo01[] {
  const grupos = new Map<string, Map<number, DadoEixo01>>();
  const outros: DadoEixo01[] = [];

  for (const dado of dados) {
    const periodo = dado.periodo.trim();
    const mes = identificarMes(periodo);
    const ano = mes ? String(mes.ano) : periodo;
    if (!/^\d{4}$/.test(ano) || ehPercentual(dado) || dado.tipo_valor === "texto") {
      outros.push(dado);
      continue;
    }
    if (String(dado.valor).trim() === "" || !Number.isFinite(Number(dado.valor))) continue;

    const chave = JSON.stringify([ano, chaveSerieHistorica(dado), dado.escala ?? ""]);
    const meses = grupos.get(chave) ?? new Map<number, DadoEixo01>();
    grupos.set(chave, meses);
    const indice = mes?.mes ?? 0;
    const anterior = meses.get(indice);
    if (!anterior || (dado.atualizado_em ?? "") > (anterior.atualizado_em ?? "")) {
      meses.set(indice, dado);
    }
  }

  for (const meses of grupos.values()) {
    const anual = meses.get(0);
    if (anual) {
      outros.push({ ...anual, periodo: anual.periodo.trim() });
      continue;
    }
    const registros = [...meses.values()];
    const base = registros[0];
    const periodo = String(identificarMes(base.periodo)!.ano);
    const valor = registros.reduce((total, dado) => total + Number(dado.valor), 0);
    outros.push({ ...base, periodo, valor });
  }

  return outros;
}

function VisualizacaoComPeriodo({ indicador, dados, aba, indicadores }: { indicador: Indicador & { tipo_visualizacao?: string }; dados: DadoEixo01[]; aba: "grafico" | "tabela"; indicadores:Indicador[] }) {
  const [escolha,setEscolha]=useState("");
  const [alvoPeriodo,setAlvoPeriodo]=useState<HTMLElement|null>(null);
  useEffect(()=>{setAlvoPeriodo(document.getElementById("radar-periodo-tags"));},[indicador.indicador_id]);
  const [visao,setVisao]=useState<"atual"|"historico">("atual");
  const registrosIndicador = dados.filter(d => d.id_indicador === indicador.indicador_id);
  const atendimentosAnuais = /^Atendimentos especializados a mulheres em situação de violência realizados[.]?$/i.test(tituloPublico(indicador.titulo));
  const registrosOriginais = atendimentosAnuais ? totalizarAtendimentosPorAno(registrosIndicador) : registrosIndicador;
  const atendimentosMensais = atendimentosAnuais && aba === "grafico"
    ? registrosIndicador.flatMap(d => {
        const mes = identificarMes(d.periodo);
        if (!mes || d.tipo_valor === "texto" || String(d.valor).trim() === "" || !Number.isFinite(Number(d.valor))) return [];
        return [{ ...d, periodo: `${mes.ano}-${String(mes.mes).padStart(2, "0")}` }];
      })
    : [];
  const anosAtendimentos = [...new Set(atendimentosMensais.map(d => d.periodo.slice(0, 4)))].sort((a, b) => Number(b) - Number(a));
  const tipo=tipoIndicador(indicador);
  const registros=aba==="grafico"&&tipo!=="tabela"?normalizarRotulosEtarios(registrosOriginais,indicador.titulo):registrosOriginais;
  if(aba==="grafico"&&ehCard(tipo))return <CardsIndicador indicador={indicador} dados={registrosOriginais} tipo={tipo}/>;
  const historicoOriginal=registros.filter(d=>d.tipo_valor!=="texto" && String(d.valor).trim()!=="" && Number.isFinite(Number(d.valor)) && d.periodo.trim());
  const patrulha=aba==="grafico"&&indicador.indicador_id==="2.5.6"?prepararPatrulhaPorZona(historicoOriginal):null;
  const registrosPrincipal=patrulha?patrulha.zonas:registros;
  const populacaoHistorica=tipo==="linhas"?prepararLinhasPopulacao(historicoOriginal,indicador.titulo):null;
  const historico=populacaoHistorica?[...populacaoHistorica.totais,...populacaoHistorica.idades]:historicoOriginal;
  const gruposHistoricos=new Map<string,Set<string>>();
  for(const d of historico){
    const chave=chaveSerieHistorica(d);
    if(!gruposHistoricos.has(chave)) gruposHistoricos.set(chave,new Set());
    gruposHistoricos.get(chave)!.add(d.periodo.trim());
  }
  const ehMapa=["mapa","mapa_ra"].includes(tipo)||(!tipo&&possuiTerritoriosRA(registros));
  const temHistorico=aba==="grafico" && tipo!=="tabela" && !ehMapa && !populacaoHistorica && (patrulha?new Set(historicoOriginal.map(d=>d.periodo.trim())).size>=2:Array.from(gruposHistoricos.values()).some(p=>p.size>=2));
  const tipoRaca=tipoComparativoRaca(indicador.titulo);
  const apenasRecortesRaciais=tipoRaca==="informalidade"||indicador.indicador_id==="8.3.2";
  const comparativoRaca=tipoRaca&&aba==="grafico"?prepararComparativoMulheresPorRaca(dados,historicoOriginal,indicadores,tipoRaca):null;
  const comparativoNaPrincipal=temHistorico&&["linhas","comparativo"].includes(tipo)&&comparativoRaca!==null&&comparativoRaca.principal.length>0;
  const generoNaPrincipal=temHistorico&&["linhas","comparativo"].includes(tipo)&&["8.3.1","8.3.3","8.5.1"].includes(indicador.indicador_id);
  const comparacaoAnual=aba==="grafico" && tipo!=="tabela" && !atendimentosAnuais && INDICADORES_COMPARACAO_ANUAL.has(indicador.indicador_id) && historicoOriginal.length>0;
  const orientacaoAnual=orientacaoBarrasAnual(tipo);
  const mostrarHistorico=temHistorico && visao==="historico";
  const periodos=Array.from(new Set(registros.filter(d=>tipo==="tabela"||(String(d.valor).trim()!=="" && Number.isFinite(Number(d.valor)))).map(d=>d.periodo.trim()).filter(Boolean)))
    .sort((a,b)=>ordenarPeriodo(b)-ordenarPeriodo(a)||b.localeCompare(a,"pt-BR",{numeric:true}));
  const temporal=!ehMapa && ["linhas","comparativo"].includes(tipo);
  const meses = periodos.map(identificarMes);
  const anos = [...new Set(meses.flatMap(mes => mes ? [String(mes.ano)] : []))];
  const mensalPorAno = temporal && !comparacaoAnual && !comparativoNaPrincipal && !generoNaPrincipal &&
    meses.every(mes => mes !== null) && anos.length > 1;
  const opcoesPeriodo = anosAtendimentos.length ? anosAtendimentos : mensalPorAno ? anos : periodos;
  const todosPeriodos = temporal && !mensalPorAno && anosAtendimentos.length === 0;
  const permite=aba==="grafico" && !["tabela","texto"].includes(tipo) && opcoesPeriodo.length>1;
  const selecionado = opcoesPeriodo.includes(escolha) || (todosPeriodos && escolha === "__todos__")
    ? escolha
    : todosPeriodos ? "__todos__" : opcoesPeriodo[0];
  const recorte = permite && selecionado !== "__todos__"
    ? registros.filter(d => mensalPorAno
      ? identificarMes(d.periodo)?.ano === Number(selecionado)
      : d.periodo.trim() === selecionado)
    : registros;
  return <>
    {temHistorico && <div className="radar-period-mode" role="group" aria-label="Visualização temporal">
      <button type="button" className={visao==="atual"?"active":""} aria-pressed={visao==="atual"} onClick={()=>setVisao("atual")}>Visualização principal</button>
      <button type="button" className={visao==="historico"?"active":""} aria-pressed={visao==="historico"} onClick={()=>setVisao("historico")}>Evolução histórica</button>
    </div>}
    {aba==="grafico" && !mostrarHistorico && !comparativoNaPrincipal && !generoNaPrincipal && (!comparacaoAnual||periodos.length===1) && alvoPeriodo && opcoesPeriodo.length>0 && createPortal(
      opcoesPeriodo.length===1 ? <span style={{display:"inline-flex",alignItems:"center",background:"#f2edf7",color:"#17365a",borderRadius:18,padding:"8px 14px",fontSize:12,fontWeight:600}}>{exibirPeriodo(opcoesPeriodo[0])}</span> :
      permite ? <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
        <label htmlFor="radar-periodo-principal" style={{fontSize:12,fontWeight:600,color:"#17365a"}}>{opcoesPeriodo.every(p=>/^\d{4}$/.test(p))?"Selecione o ano":"Selecione o período"}</label>
        <select id="radar-periodo-principal" style={{width:"auto",maxWidth:"100%",height:34,border:"1px solid #ded2eb",borderRadius:18,padding:"0 12px",background:"#f2edf7",color:"#17365a",font:"inherit",fontSize:12,fontWeight:600,cursor:"pointer"}} value={selecionado} onChange={e=>setEscolha(e.target.value)}>
          {todosPeriodos&&<option value="__todos__">Todos os períodos</option>}
          {opcoesPeriodo.map(p=><option key={p} value={p}>{exibirPeriodo(p)}</option>)}
        </select>
      </div>:null,alvoPeriodo)}
    {mostrarHistorico&&patrulha ? <>
      {patrulha.calculados.length>0&&<p className="radar-history-note">Total calculado pela soma das quatro zonas com dados publicados em {patrulha.calculados.sort((a,b)=>ordenarPeriodo(a)-ordenarPeriodo(b)).map(exibirPeriodo).join(", ")}.</p>}
      {patrulha.ausentes.length>0&&<p className="radar-history-note">Não há total comparável para {patrulha.ausentes.map(exibirPeriodo).join(", ")}; não foram somados recortes incompletos ou divergentes.</p>}
      <HistoricoIndicador key="patrulha-total" dados={patrulha.totais} formatar={formatarDadoIndicador} patrulha principal />
    </> : mostrarHistorico ? <HistoricoIndicador key="historico" dados={comparativoNaPrincipal&&comparativoRaca?comparativoRaca.historico:historico} formatar={formatarDadoIndicador} comparativoRaca={comparativoNaPrincipal} temTotal={comparativoRaca?.temTotal??true} compacto={generoNaPrincipal} individualInicial={generoNaPrincipal||(comparativoNaPrincipal&&!apenasRecortesRaciais&&!(comparativoRaca?.temTotal))} avisarTotal={tipoRaca!=="ocupadas"&&!apenasRecortesRaciais} /> : anosAtendimentos.length > 0 ? <ComparacaoAnual dados={atendimentosMensais.filter(d => d.periodo.startsWith(selecionado + "-"))} titulo={indicador.titulo} orientacao="vertical" mensal /> : comparativoNaPrincipal&&comparativoRaca ? <HistoricoIndicador key="principal-raca" dados={comparativoRaca.principal} formatar={formatarDadoIndicador} comparativoRaca principal /> : generoNaPrincipal ? <HistoricoIndicador key="principal-genero" dados={historico} formatar={formatarDadoIndicador} compacto principal /> : patrulha&&tipo==="linhas" ? <HistoricoIndicador key="patrulha-zonas" dados={patrulha.zonas} formatar={formatarDadoIndicador} patrulha principal /> : comparacaoAnual&&orientacaoAnual ? <ComparacaoAnual dados={patrulha?patrulha.zonas:historicoOriginal} titulo={indicador.titulo} orientacao={orientacaoAnual} /> : comparacaoAnual&&["linhas","comparativo","barras_empilhadas","cards"].includes(tipo) ? <VisualizacaoEixo1 indicador={indicador} dados={registrosPrincipal} aba={aba} /> : comparacaoAnual&&periodos.length>1&&!["texto","tabela"].includes(tipo) ? <div className="radar-annual-panels">{[...periodos].reverse().map(p=><section key={p}><h4>{exibirPeriodo(p)}</h4><VisualizacaoEixo1 indicador={indicador} dados={registrosPrincipal.filter(d=>d.periodo.trim()===p)} aba={aba}/></section>)}</div> : <VisualizacaoEixo1 key={mensalPorAno ? selecionado : undefined} indicador={indicador} dados={recorte} aba={aba} mesesNoMesmoAno={mensalPorAno} />}
  </>;
}

function identificarRA(territorio:string):number|null {
  const normalizar=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const n=normalizar(territorio??"");
  const nome=n.replace(/^(?:(?:ra|regiao administrativa)\s+)?(?:[ivxlcdm]+|\d+)\s+(?:ra\s+)?/,"").replace(/^(?:ra|regiao administrativa)\s+(?:de\s+)?/,"");
  const achou=regioes.find(([,rotulo])=>normalizar(rotulo)===nome || normalizar(rotulo)===n);
  return achou?.[0]??null;
}
function possuiTerritoriosRA(dados:DadoEixo01[]):boolean {
  const territorios=Array.from(new Set(dados.map(d=>d.territorio?.trim()).filter(Boolean)));
  const ras=territorios.filter(t=>identificarRA(t)!==null);
  return ras.length>0 && territorios.every(t=>identificarRA(t)!==null || /^(?:municipio (?:do|de) )?rio de janeiro$|^total(?: geral)?$/i.test(t));
}
function localizarRA(dado: DadoEixo01): number | null {
  return identificarRA(dado.territorio) ?? identificarRA(dado.categoria_recorte);
}

function categoriaMapa(dado: DadoEixo01): string {
  return identificarRA(dado.categoria_recorte) === null ? dado.categoria_recorte : "";
}

function chaveRecorteMapa(dado: DadoEixo01, categoria = categoriaMapa(dado)): string {
  return JSON.stringify([categoria,dado.serie_subrecorte,dado.metrica,dado.unidade_dado,dado.tipo_valor]);
}

function MapasRegioesAdministrativas({dados,formatar}:{dados:DadoEixo01[];formatar:(d:DadoEixo01)=>string}) {
  const [recorte,setRecorte]=useState("");
  const periodos = new Set(dados.map(dado => dado.periodo.trim()).filter(Boolean));
  const anual = periodos.size === 1 && [...periodos].every(periodo => /^\d{4}$/.test(periodo));
  const opcoes = new Map<string, string>();
  for (const dado of dados) {
    if (localizarRA(dado) === null) continue;
    const titulo = [categoriaMapa(dado), dado.serie_subrecorte, dado.metrica, dado.unidade_dado].filter(Boolean).join(" · ") || "Total";
    opcoes.set(chaveRecorteMapa(dado), titulo);
  }

  const atual = opcoes.has(recorte) ? recorte : opcoes.keys().next().value;
  if (anual && opcoes.size > 1) {
    return <div className="radar-mapas-comparacao">
      {[...opcoes].map(([chave, titulo]) => (
        <MapaRegioesAdministrativas key={chave} dados={dados} formatar={formatar} recorte={chave} titulo={titulo} />
      ))}
    </div>;
  }

  return <>
    {opcoes.size > 1 && <div className="radar-history-filter radar-mapa-filtro">
      <label htmlFor="radar-ra-recorte">Recorte do mapa</label>
      <select id="radar-ra-recorte" value={atual} onChange={event => setRecorte(event.target.value)}>
        {[...opcoes].map(([chave, titulo]) => <option key={chave} value={chave}>{titulo}</option>)}
      </select>
    </div>}
    <MapaRegioesAdministrativas key={atual} dados={dados} formatar={formatar} recorte={atual} />
  </>;
}

function MapaRegioesAdministrativas({dados,formatar,recorte,titulo}:{
  dados:DadoEixo01[];
  formatar:(d:DadoEixo01)=>string;
  recorte?:string;
  titulo?:string;
}) {
  const [ativa,setAtiva]=useState<number|null>(null);
  const [tooltip,setTooltip]=useState<{id:number;x:number;y:number}|null>(null);
  const mapaRef=useRef<HTMLDivElement>(null);
  const mostrar=(id:number,elemento:SVGPathElement,x?:number,y?:number)=>{
    const box=mapaRef.current?.getBoundingClientRect();if(!box)return;
    const r=elemento.getBoundingClientRect();
    setAtiva(id);setTooltip({id,x:Math.max(8,Math.min(box.width-8,(x??r.left+r.width/2)-box.left)),y:(y??r.top+r.height/2)-box.top});
  };
  const associados=dados.map(d=>({d,id:localizarRA(d)})).filter(x=>x.id!==null);
  const porRa=new Map<number,DadoEixo01[]>();
  for(const {d,id} of associados){if(id===null||chaveRecorteMapa(d)!==recorte)continue;if(!porRa.has(id))porRa.set(id,[]);porRa.get(id)!.push(d);}
  const unicos=new Map(Array.from(porRa).filter(([,ds])=>ds.length===1).map(([id,ds])=>[id,ds[0]]));
  const valores=Array.from(unicos.values()).map(valorExibicao);
  const min=valores.length?Math.min(...valores):0,max=valores.length?Math.max(...valores):0;
  const paleta=["#eee2f7","#d3b6eb","#af7ed5","#8846b7","#542083"];
  const cor=(d?:DadoEixo01)=>!d?"#e2e5e9":paleta[max===min?2:Math.min(4,Math.floor((valorExibicao(d)-min)/(max-min)*5))];
  const regiao=regioes.find(([id])=>id===ativa);
  const dadoAtivo=ativa===null?undefined:unicos.get(ativa);
  const ignorado=(d:DadoEixo01)=>localizarRA(d)===null && /(?:ignorad[oa]|nao (?:informad[oa]|preenchid[oa])|sem (?:informacao|territorio)|^999(?:\s|$))/i.test([d.categoria_recorte,d.territorio].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g,""));
  const corresponde=(d:DadoEixo01)=>{
    return !recorte || chaveRecorteMapa(d) === recorte || chaveRecorteMapa(d, "") === recorte;
  };
  const semTerritorio=dados.filter(d=>ignorado(d)&&corresponde(d));
  const outros=dados.filter(d=>localizarRA(d)===null&&!ignorado(d)&&corresponde(d));
  const fmtNumero=(v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:2})+(valores.length&&Array.from(unicos.values()).every(ehPercentual)?"%":"");
  return <div style={{padding:16}}>
    {titulo && <h4 className="radar-mapa-titulo">{titulo}</h4>}
    <div style={{display:"flex",alignItems:"flex-start",gap:20,flexWrap:"wrap"}}>
    <div ref={mapaRef} style={{position:"relative",flex:"1 1 480px",minWidth:0}} onMouseLeave={()=>{setAtiva(null);setTooltip(null);}}>
    <svg viewBox="-12 -12 742 395" role="group" aria-label={titulo ? `Mapa das regiões administrativas do Rio de Janeiro — ${titulo}` : "Mapa das regiões administrativas do Rio de Janeiro"} style={{width:"100%",maxHeight:570,display:"block",background:"transparent",borderRadius:12}}>
      {regioes.map(([id,nome,path])=>{const d=unicos.get(id);return <path key={id} d={path} fill={cor(d)} fillRule="evenodd" stroke={ativa===id?"#17365a":"#fff"} strokeWidth={ativa===id?2.2:0.8} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" tabIndex={0} role="button" aria-label={nome+": "+(d?formatar(d):"Sem dados")} style={{cursor:"pointer",outline:"none",transition:"stroke .12s,fill .12s"}} onMouseEnter={e=>mostrar(id,e.currentTarget,e.clientX,e.clientY)} onMouseMove={e=>mostrar(id,e.currentTarget,e.clientX,e.clientY)} onMouseLeave={()=>{setAtiva(null);setTooltip(null);}} onFocus={e=>mostrar(id,e.currentTarget)} onBlur={()=>{setAtiva(null);setTooltip(null);}} onClick={e=>mostrar(id,e.currentTarget)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();mostrar(id,e.currentTarget);}if(e.key==="Escape"){setAtiva(null);setTooltip(null);}}}/>;})}
      {ativa!==null&&<path d={regioes.find(([id])=>id===ativa)?.[2]} fill="none" stroke="#17365a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none"/>}
    </svg>
    {tooltip&&regiao&&<div className="radar-mapa-tooltip" role="status" style={{left:`clamp(95px, ${tooltip.x}px, calc(100% - 95px))`,top:tooltip.y}}><strong style={{display:"block",fontSize:13}}>{regiao[1]}</strong><span style={{display:"block",marginTop:4,fontSize:14,fontWeight:700,color:"#6D2DAD"}}>{dadoAtivo?formatar(dadoAtivo):"Sem dados"}</span></div>}
    </div>
    {semTerritorio.length>0&&<aside style={{flex:"0 1 210px",padding:16,border:"1px solid #e2d7ed",borderRadius:16,background:"#f9f7fc",color:"#17365a"}}><strong style={{fontSize:13}}>Território não preenchido</strong>{semTerritorio.map((d,i)=><div key={i} style={{marginTop:8}}><strong style={{fontSize:24,color:"#6D2DAD"}}>{formatar(d)}</strong>{semTerritorio.length>1&&<small style={{display:"block"}}>{[d.serie_subrecorte,d.metrica].filter(Boolean).join(" · ")}</small>}</div>)}<small style={{display:"block",marginTop:8}}>Registros sem identificação da região administrativa.</small></aside>}
    </div>
    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginTop:14}}>
      <small>{fmtNumero(min)}</small><div style={{display:"flex",width:160,height:12,borderRadius:6,overflow:"hidden"}}>{paleta.map(c=><span key={c} style={{background:c,flex:1}}/>)}</div><small>{fmtNumero(max)}</small><span style={{width:12,height:12,background:"#e2e5e9",marginLeft:12}}/><small>Sem dados</small>
    </div>
    <p className="radar-mapa-instrucao">Selecione uma região para consultar o valor.</p>
    <small>{unicos.size} de {regioes.length} regiões com valores únicos no recorte. Limites simplificados para visualização.</small>
    {porRa.size!==unicos.size&&<p>Algumas regiões possuem mais de um registro no mesmo recorte e não foram agregadas automaticamente.</p>}
    {outros.length>0&&<div style={{marginTop:12}}><strong>Outros registros sem localização no mapa</strong>{outros.map((d,i)=><div key={i}>{d.categoria_recorte||exibirTerritorio(d.territorio)} · {formatar(d)}</div>)}</div>}
    {!associados.length&&<p>Não foi possível relacionar os nomes ou códigos das regiões aos dados publicados.</p>}
  </div>;
}

// Para contagens populacionais, um total publicado tem precedência sobre parcelas por idade.
function prepararLinhasPopulacao(dados:DadoEixo01[],titulo:string) {
  if(!/popula[cç][aã]o/i.test(titulo)||!/(?:idade|anos|et[aá]ri)/i.test(titulo))return null;
  const intervalo=titulo.match(/(\d{1,3})\s*(?:a|até|[-–])\s*(\d{1,3})\s*anos?/i);
  const normalizar=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const genero=(v:string)=>/^(meninas?|mulheres?|feminino)$/.test(normalizar(v))?"Meninas":/^(meninos?|homens?|masculino)$/.test(normalizar(v))?"Meninos":"";
  const faixa=(v:string):[number,number]|null=>{
    const n=normalizar(v);
    const simples=n.match(/^(\d{1,3})(?:\s*anos?)?$/);
    if(simples)return [Number(simples[1]),Number(simples[1])];
    if(/^(?:menor(?:es)? de|menos de|abaixo de)\s*1\s*ano$/.test(n))return [0,0];
    const f=n.match(/^(\d{1,3})\s*(?:a|ate|[-–—−])\s*(\d{1,3})(?:\s*anos?)?$/);
    return f?[Number(f[1]),Number(f[2])]:null;
  };
  const grupos=new Map<string,{totais:DadoEixo01[];idades:{d:DadoEixo01;f:[number,number]}[]}>();
  for(const d of dados){
    if(ehPercentual(d)||/taxa|m[eé]dia|propor[cç][aã]o/i.test(d.metrica??""))continue;
    const c=d.categoria_recorte.trim(),t=d.serie_subrecorte.trim();
    const sexo=genero(t)||genero(c);
    if(!sexo)continue;
    const outra=genero(t)?c:t;
    const f=faixa(outra);
    const total=!outra||/^(?:total(?: geral)?|todas? as idades)$/.test(normalizar(outra))||(f&&intervalo&&f[0]===Number(intervalo[1])&&f[1]===Number(intervalo[2])&&f[0]!==f[1]);
    if(!total&&!f)continue;
    const registro={...d,serie_subrecorte:sexo,categoria_recorte:total?"Total":f![0]===f![1]?f![0]+" anos":f![0]+"–"+f![1]+" anos"};
    const k=JSON.stringify([d.periodo.trim(),d.territorio.trim(),sexo,d.metrica?.trim()??"",d.unidade_dado?.trim()??"",d.tipo_valor?.trim()??""]);
    if(!grupos.has(k))grupos.set(k,{totais:[],idades:[]});
    const g=grupos.get(k)!;
    if(total)g.totais.push(registro);else if(f)g.idades.push({d:registro,f});
  }
  const totais:DadoEixo01[]=[],idades:DadoEixo01[]=[];
  for(const g of grupos.values()){
    idades.push(...g.idades.map(x=>x.d));
    const publicados=Array.from(new Set(g.totais.map(d=>Number(d.valor))));
    if(publicados.length===1){totais.push(g.totais[0]);continue;}
    if(publicados.length||!intervalo||!g.idades.length)continue;
    const primeiro=Number(intervalo[1]),ultimo=Number(intervalo[2]);
    const cobertura=new Set<number>();let valido=true;
    for(const {f} of g.idades){if(f[0]<primeiro||f[1]>ultimo||f[1]<f[0]){valido=false;break;}for(let i=f[0];i<=f[1];i++){if(cobertura.has(i))valido=false;cobertura.add(i);}}
    if(valido&&cobertura.size===ultimo-primeiro+1)totais.push({...g.idades[0].d,categoria_recorte:"Total",valor:g.idades.reduce((n,x)=>n+Number(x.d.valor),0)});
  }
  return grupos.size?{totais,idades}:null;
}
function GraficoColunasPorIdade({dados,formatar}:{dados:DadoEixo01[];formatar:(d:DadoEixo01)=>string}){
  const categorias=Array.from(new Set(dados.map(d=>d.categoria_recorte))).sort(compararFaixasEtarias);
  const chaveSerie=(d:DadoEixo01)=>JSON.stringify([d.serie_subrecorte,d.territorio,d.metrica,d.unidade_dado]);
  const series=Array.from(new Set(dados.map(chaveSerie)));
  const nomes=series.map(k=>{const d=dados.find(d=>chaveSerie(d)===k)!;return d.serie_subrecorte||d.territorio.trim()||"Total";});
  const cores=coresPorCategoria(nomes);
  const {piso,teto,marcas,formatar:fmt}=escalaLinhas([0,...dados.map(valorExibicao)],dados.every(ehPercentual));
  const larguraGrupo=740/Math.max(1,categorias.length);
  const largura=Math.min(34,larguraGrupo*.78/Math.max(1,series.length));
  const x=(i:number)=>82+(i+.5)*larguraGrupo;
  const y=(v:number)=>320-(v-piso)/(teto-piso)*270;
  const [hover,setHover]=useState<string|null>(null);
  const [foco,setFoco]=useState<string|null>(null);
  const ativa=hover??foco;
  const svgRef=useRef<SVGSVGElement>(null);
  const caixa=useRef<HTMLDivElement>(null);
  const [posicao,setPosicao]=useState<{x:number;y:number}|null>(null);
  const grupos=categorias.map((categoria,j)=>({
    categoria,j,
    itens:series.flatMap((k,i)=>{
      const matches=dados.filter(d=>chaveSerie(d)===k&&d.categoria_recorte===categoria);
      if(matches.length!==1)return [];
      const d=matches[0];
      return [{chave:k,i,serie:nomes[i],cor:cores[i],periodo:exibirPeriodo(d.periodo),valor:formatar(d),numero:valorExibicao(d)}];
    })
  }));
  const grupoAtivo=grupos.find(g=>g.categoria===ativa&&g.itens.length);
  const periodos=[...new Set(grupoAtivo?.itens.map(item=>item.periodo)??[])];
  const periodoComum=periodos.length===1?periodos[0]:"";
  useLayoutEffect(()=>{
    if(!grupoAtivo)return;
    const localizar=()=>{
      if(!svgRef.current||!caixa.current)return;
      const grupo=svgRef.current.querySelector<SVGGElement>(`[data-age-index="${grupoAtivo.j}"]`);
      if(!grupo)return;
      const barras=Array.from(grupo.querySelectorAll<SVGRectElement>(".radar-age-bar")).map(b=>b.getBoundingClientRect());
      if(!barras.length)return;
      const left=Math.min(...barras.map(b=>b.left)),right=Math.max(...barras.map(b=>b.right));
      const top=Math.min(...barras.map(b=>b.top)),bottom=Math.max(...barras.map(b=>b.bottom));
      if(bottom<0||top>window.innerHeight||right<0||left>window.innerWidth){setPosicao(null);return;}
      const tamanho=caixa.current.getBoundingClientRect(),margem=12;
      const px=Math.max(margem,Math.min((left+right-tamanho.width)/2,window.innerWidth-tamanho.width-margem));
      const acima=top-tamanho.height-margem;
      const py=Math.max(margem,Math.min(acima>=margem?acima:bottom+margem,window.innerHeight-tamanho.height-margem));
      setPosicao({x:px,y:py});
    };
    localizar();
    window.addEventListener("resize",localizar);
    window.addEventListener("scroll",localizar,true);
    return()=>{window.removeEventListener("resize",localizar);window.removeEventListener("scroll",localizar,true);};
  },[ativa,dados]);
  return <div style={{padding:20}}>
    <div className="radar-view-legend">{nomes.map((n,i)=><span className="radar-grouped-legend" key={series[i]}><i style={{background:cores[i]}} aria-hidden="true"/>{n}</span>)}</div>
    <GraficoComRolagem rotulo="Gráfico de distribuição por idade">
      <svg ref={svgRef} viewBox="0 0 900 375" style={{width:"100%",display:"block"}} role="group" aria-label="Distribuição por idade">
        {marcas.map(v=><g key={v}><line x1="82" x2="822" y1={y(v)} y2={y(v)} stroke="#e8e0ec"/><text x="72" y={y(v)+4} textAnchor="end" fontSize="12" fill="#53657c">{fmt(v)}</text></g>)}
        {grupos.map(g=><g key={g.categoria} data-age-index={g.j} role="img" tabIndex={g.itens.length?0:undefined}
          aria-label={[g.categoria,...g.itens.map(item=>item.serie+", "+item.periodo+": "+item.valor)].join("; ")}
          className={`radar-age-category${ativa===g.categoria?" is-tooltip-active":""}`}
          onPointerEnter={()=>{setHover(g.categoria);}}
          onPointerLeave={()=>setHover(null)}
          onFocus={()=>setFoco(g.categoria)} onBlur={()=>setFoco(null)}
          onClick={()=>{setHover(g.categoria);}}
          onKeyDown={e=>{if(e.key==="Escape"){setHover(null);setFoco(null);}}}>
          <rect x={82+g.j*larguraGrupo} y="50" width={larguraGrupo} height="312" fill="transparent" pointerEvents="all"/>
          {g.itens.map(item=><rect className="radar-age-bar" key={item.chave} x={x(g.j)+(item.i-series.length/2)*largura+1} y={Math.min(y(item.numero),y(0))} width={Math.max(1,largura-2)} height={Math.abs(y(item.numero)-y(0))} rx="3" fill={item.cor}/>)}
          <text x={x(g.j)} y="350" textAnchor="middle" fontSize="12" fill="#53657c">{g.categoria}</text>
        </g>)}
      </svg>
    </GraficoComRolagem>
    {grupoAtivo&&createPortal(
      <div ref={caixa} className="radar-category-tooltip" role="tooltip" style={{left:posicao?.x??-9999,top:posicao?.y??-9999,visibility:posicao?"visible":"hidden"}}>
        <div className="radar-category-tooltip-heading">
          <strong>{grupoAtivo.categoria}</strong>
          {periodoComum&&<span>{periodoComum}</span>}
        </div>
        <div className="radar-category-tooltip-rows">
          {grupoAtivo.itens.map(item=><div key={item.chave} className="radar-category-tooltip-row">
            <i style={{backgroundColor:item.cor}} aria-hidden="true"/>
            <span>{item.serie}{!periodoComum&&item.periodo&&<small>{item.periodo}</small>}</span>
            <b>{item.valor}</b>
          </div>)}
        </div>
      </div>,document.body)}
  </div>;
}

// Quando o catálogo define pizza, o recorte pode estar no território,
// não apenas nas colunas de categoria ou série.
function dimensaoPizza(dados:DadoEixo01[]):"categoria"|"serie"|"territorio"{
  const distintos=(valores:string[])=>new Set(valores.map(v=>v.trim()).filter(Boolean)).size;
  const categorias=distintos(dados.map(d=>d.categoria_recorte));
  const series=distintos(dados.map(d=>d.serie_subrecorte));
  if(categorias>1)return "categoria";
  if(series>1)return "serie";
  const compativeis=new Set(dados.map(d=>JSON.stringify([d.periodo.trim(),d.categoria_recorte.trim(),d.serie_subrecorte.trim(),d.metrica?.trim()??"",d.unidade_dado?.trim()??"",d.tipo_valor?.trim()??"",d.escala?.trim()??""]))).size===1;
  if(compativeis&&dados.every(d=>!!d.territorio.trim())&&distintos(dados.map(d=>d.territorio))>1&&!dados.some(ehPercentual))return "territorio";
  return "categoria";
}

function VisualizacaoEixo1({ indicador, dados, aba, mesesNoMesmoAno = false }: { indicador: Indicador & { tipo_visualizacao?: string }; dados: DadoEixo01[]; aba: "grafico" | "tabela"; mesesNoMesmoAno?: boolean }) {
  const [metrica, setMetrica] = useState("");
  const [ordem, setOrdem] = useState<"maior" | "menor">("maior");
  const [pontoAtivo, setPontoAtivo] = useState<null | {periodo:string;serie:string;valor:string;cor:string;x:number;y:number}>(null);
  const [fatiaAtiva, setFatiaAtiva] = useState<number | null>(null);
  const registros = dados.filter(d => d.id_indicador === indicador.indicador_id);
  const validos = registros.filter(d => String(d.valor).trim() !== "" && Number.isFinite(Number(d.valor)));
  const tipo = tipoIndicador(indicador);
  const fmt = formatarDadoIndicador;
  if (aba==="grafico" && (["mapa","mapa_ra"].includes(tipo) || (!tipo && possuiTerritoriosRA(validos)))) return <MapasRegioesAdministrativas dados={validos} formatar={fmt} />;
  if (tipo === "tabela") return <TabelaIndicador dados={registros} formatar={fmt} />;
  if(ehCard(tipo)&&aba==="grafico")return <CardsIndicador indicador={indicador} dados={registros} tipo={tipo}/>;
  if (!validos.length) return aba==="tabela"?<TabelaRegistros dados={registros} formatar={fmt}/>:<div className="radar-chart-empty"><p>Dados ainda não disponíveis.</p></div>;
  // Pizza genérica: usa categorias reais, independentemente de sexo.
  // Nunca acrescenta linhas de total como uma fatia adicional.
  if (tipo === "pizza" && aba === "grafico") {
    const eTotal = (nome: string) => /^(total|total geral|população total)$/i.test(nome.trim());
    const dimensao=dimensaoPizza(validos);
    const nomeFatia = (d: DadoEixo01) => dimensao==="territorio" ? d.territorio.trim()
      : dimensao==="serie" ? d.serie_subrecorte.trim() || d.categoria_recorte.trim()
      : d.categoria_recorte.trim() || d.serie_subrecorte.trim();
    const grupos = new Map<string, number>();
    const conflitosTerritoriais=new Set<string>();
    for (const d of validos) {
      const nome = nomeFatia(d);
      const valor = valorExibicao(d);
      if (!nome || eTotal(nome) || !Number.isFinite(valor) || valor < 0) continue;
      if(dimensao==="territorio"){
        // Um total municipal não é uma zona adicional; não contar duas vezes.
        if(/^(?:rio de janeiro|munic[ií]pio do rio de janeiro|cidade do rio de janeiro)$/i.test(nome))continue;
        if(grupos.has(nome)&&grupos.get(nome)!==valor)conflitosTerritoriais.add(nome);
        else grupos.set(nome,valor);
      }else grupos.set(nome, (grupos.get(nome) ?? 0) + valor);
    }
    if(conflitosTerritoriais.size)return <div className="radar-chart-empty"><p>Há valores divergentes para um mesmo território. Consulte a tabela de dados.</p></div>;
    const fatias = Array.from(grupos, ([nome, valor]) => ({ nome, valor })).filter(f => f.valor > 0);
    const etarias = dimensaoEtaria(fatias.map(f=>f.nome),indicador.titulo);
    if(etarias || indicador.indicador_id==="2.1.92" || fatias.some(f=>ordemEscolaridade(f.nome,indicador.indicador_id)!==null))fatias.sort((a,b)=>compararCategoriasGrafico(a.nome,b.nome,0,0,etarias,indicador.indicador_id==="2.1.92",indicador.indicador_id));
    const total = fatias.reduce((soma, f) => soma + f.valor, 0);
    if (fatias.length < 2 || total <= 0) return <div className="radar-chart-empty"><p>Não há pelo menos duas categorias com valores positivos para este gráfico de pizza.</p></div>;
    const coresFatia = coresPorCategoria(fatias.map(f => f.nome));
    const percentual = validos.every(ehPercentual);
    const formatoPercentual = (n:number) => n.toLocaleString("pt-BR",{maximumFractionDigits:2})+"%";
    const unidades = Array.from(new Set(validos.map(d => d.unidade_dado?.trim()).filter(Boolean)));
    const unidade = unidades.length === 1 ? unidades[0] : "";
    let acumulado = 0;
    const partes = fatias.map((f, i) => {
      const inicio = acumulado;
      const participacao = f.valor / total * 100;
      acumulado += participacao;
      return {
        ...f,
        cor: coresFatia[i],
        inicio,
        fim: acumulado,
        participacao,
        valorExibido: percentual ? formatoPercentual(f.valor)
          : f.valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + (unidade ? ` ${unidade}` : ""),
      };
    });
    const coordenada = (graus: number) => {
      const radianos = (graus - 90) * Math.PI / 180;
      return { x: 100 + 99 * Math.cos(radianos), y: 100 + 99 * Math.sin(radianos) };
    };
    const caminho = (inicio: number, fim: number) => {
      const a = coordenada(inicio * 3.6);
      const b = coordenada(fim * 3.6);
      return `M 100 100 L ${a.x} ${a.y} A 99 99 0 ${fim - inicio > 50 ? 1 : 0} 1 ${b.x} ${b.y} Z`;
    };
    const ativa = fatiaAtiva !== null ? partes[fatiaAtiva] : null;
    return <div className="radar-pie-layout">
      <div className="radar-pie-interactive">
        <svg viewBox="0 0 200 200" className="radar-pie-circle" role="group"
          aria-label="Gráfico de pizza interativo. Passe o mouse ou use Tab para consultar cada fatia.">
          {partes.map((f,i) => <path key={f.nome}
            d={caminho(f.inicio, f.fim)}
            fill={f.cor}
            tabIndex={0}
            role="img"
            aria-label={`${f.nome}: ${f.valorExibido}${percentual ? "" : `; participação ${formatoPercentual(f.participacao)}`}`}
            onMouseEnter={() => setFatiaAtiva(i)}
            onMouseLeave={() => setFatiaAtiva(null)}
            onFocus={() => setFatiaAtiva(i)}
            onBlur={() => setFatiaAtiva(null)}>
          </path>)}
        </svg>
        {ativa && <div className="radar-pie-tooltip" role="status">
          <strong><i style={{background:ativa.cor}} />{ativa.nome}</strong>
          <span>{ativa.valorExibido}</span>
          {!percentual && <small>Participação: {formatoPercentual(ativa.participacao)}</small>}
        </div>}
      </div>
      <div className="radar-pie-legend">
        <strong>{dimensao==="territorio"?"Distribuição por território":"Distribuição por categoria"}</strong>
        {partes.map(f => <div className="radar-pie-legend-item" key={f.nome}>
          <span className="radar-pie-legend-name"><i style={{background:f.cor}}/>{f.nome}</span>
          {!percentual && <b>{f.valorExibido}</b>}
          <span>{percentual ? f.valorExibido : formatoPercentual(f.participacao)}</span>
        </div>)}
        {!percentual && <small>Total: {total.toLocaleString("pt-BR", {maximumFractionDigits:2})}{unidade ? ` ${unidade}` : ""}</small>}
      </div>
    </div>;
  }
  const isPir = tipo === "piramide";
  if (isPir && aba === "grafico") {
    const sexoPir = (rotulo:string) => {
      const n=(rotulo??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
      if(/^(?:sexo\s+)?(?:feminino|feminina|f|mulher(?:es)?|meninas?)$/.test(n))return "f";
      if(/^(?:sexo\s+)?(?:masculino|masculina|m|homem|homens|meninos?)$/.test(n))return "m";
      return null;
    };
    const registrosPir = validos.flatMap(d=>{
      const sexoSerie=sexoPir(d.serie_subrecorte),sexoCategoria=sexoPir(d.categoria_recorte);
      const sexo=sexoSerie??sexoCategoria??sexoPir(d.metrica??"");
      const faixa=(sexoSerie?d.categoria_recorte:sexoCategoria?d.serie_subrecorte:d.categoria_recorte).trim();
      return sexo&&faixa&&Number.isFinite(valorExibicao(d))?[{d,sexo,faixa}]:[];
    });
    const faixas = Array.from(new Set(registrosPir.map(r => r.faixa)))
      .filter(Boolean)
      .sort((a, b) => {
        const idadeInicial = (faixa: string) => {
          const numero = faixa.match(/\d+/);
          return numero ? Number(numero[0]) : Number.POSITIVE_INFINITY;
        };
        return compararFaixasEtarias(a,b);
      });
    const percentualPir = registrosPir.length>0 && registrosPir.every(r=>ehPercentual(r.d));
    const maxPir = Math.max(0, ...registrosPir.map(r => Math.abs(valorExibicao(r.d)))) || 1;
    const fmtPir = (n: number|null) => n===null?"—":Math.abs(n).toLocaleString("pt-BR", {maximumFractionDigits:percentualPir?2:0})+(percentualPir?"%":"");
    if(!registrosPir.length)return <p>Não foi possível identificar os recortes de sexo nos dados deste período.</p>;
    return (
      <div style={{padding:"16px 4px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 125px 1fr",gap:12,marginBottom:14,textAlign:"center",fontWeight:700}}>
          <span>Homens</span><span>Faixa etária</span><span>Mulheres</span>
        </div>
        {faixas.map(faixa => {
          const registroHomens=registrosPir.find(r=>r.faixa===faixa&&r.sexo==="m");
          const registroMulheres=registrosPir.find(r=>r.faixa===faixa&&r.sexo==="f");
          const homens=registroHomens?Math.abs(valorExibicao(registroHomens.d)):null;
          const mulheres=registroMulheres?Math.abs(valorExibicao(registroMulheres.d)):null;
          return <div key={faixa} style={{display:"grid",gridTemplateColumns:"1fr 125px 1fr",alignItems:"center",gap:12,marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:8}}>
              <small>{fmtPir(homens)}</small>
              <div style={{width:"75%",display:"flex",justifyContent:"flex-end"}}>
                <div title={`Homens: ${fmtPir(homens)}`} style={{width:`${(homens??0)/maxPir*100}%`,height:22,background:"#42B9EB",borderRadius:"5px 0 0 5px"}} />
              </div>
            </div>
            <span style={{fontSize:12,textAlign:"center"}}>{faixa}</span>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:"75%"}}>
                <div title={`Mulheres: ${fmtPir(mulheres)}`} style={{width:`${(mulheres??0)/maxPir*100}%`,height:22,background:"#6D2DAD",borderRadius:"0 5px 5px 0"}} />
              </div>
              <small>{fmtPir(mulheres)}</small>
            </div>
          </div>;
        })}
      </div>
    );
  }
  if (tipo === "comparativo" && aba === "grafico") {
    return <GraficoComparativo dados={validos} titulo={indicador.titulo} />;
  }
  if (tipo === "barras_empilhadas" && aba === "grafico") {
    return <GraficoBarrasEmpilhadas dados={validos} titulo={indicador.titulo} />;
  }
  const metricas = Array.from(new Set(validos.map(d => d.serie_subrecorte).filter(Boolean)));
  const uf = tipo === "barras_uf";
  const grupoTaxa = (m: string) => /taxa/i.test(m);
  const metricaAtual = metricas.includes(metrica) ? metrica : (metricas.find(m => !grupoTaxa(m)) || metricas[0]);
  const linhasOriginais = validos.filter(d => d.tipo_valor !== "texto");
  const dadosPopulacao=tipo==="linhas"?prepararLinhasPopulacao(linhasOriginais,indicador.titulo):null;
  const linhas=aba==="grafico"&&dadosPopulacao?dadosPopulacao.totais:linhasOriginais;
  const periodos = Array.from(new Set(linhasOriginais.map(d => exibirPeriodo(d.periodo)))).sort((a,b) => ordenarPeriodo(a)-ordenarPeriodo(b) || a.localeCompare(b,"pt-BR",{numeric:true}));
  const nomeSerie = (d: DadoEixo01) => d.serie_subrecorte || d.categoria_recorte || (d.territorio && periodos.length > 1 ? d.territorio.trim() : "") || "Total";
  const seriesLinha = Array.from(new Set(linhas.map(nomeSerie))).filter(Boolean);
  ordenarLegendasDimensionais(seriesLinha,indicador.indicador_id==="2.1.92" && seriesLinha.some(nome=>ordemRacaCategoria(nome)<5),indicador.indicador_id);
  const graficoTemporal = tipo === "linhas" && new Set(linhasOriginais.map(d=>d.periodo)).size > 1;
  const graficoIdades=aba==="grafico"&&tipo==="linhas"&&new Set(linhasOriginais.map(d=>d.periodo)).size===1&&(!!dadosPopulacao||(linhasOriginais.filter(d=>inicioFaixaEtaria(d.categoria_recorte)!==null).length>1));
  const metricasUF = Array.from(new Set(validos.map(d => d.metrica).filter((m): m is string => Boolean(m))));
  const [metricaUF, setMetricaUF] = [metrica, setMetrica];
  const metricaUFAtual = metricasUF.includes(metricaUF) ? metricaUF : (metricasUF.find(m => /quantidade|casos/i.test(m)) || metricasUF[0]);
  const valoresLinha = linhas.map(valorExibicao);
  // Escalas arredondadas com intervalos inteiros (1, 2 ou 5 x potência de 10).
  // Não arredonda os dados; apenas os números mostrados nos eixos.
  const passoEixo = (maiorValor: number) => {
    const bruto = Math.max(1, Math.abs(maiorValor) / 4);
    const potencia = 10 ** Math.floor(Math.log10(bruto));
    const normalizado = bruto / potencia;
    const multiplicador = normalizado <= 1 ? 1 : normalizado <= 2 ? 2 : normalizado <= 5 ? 5 : 10;
    return Math.max(1, multiplicador * potencia);
  };
  const {piso:minLinha,teto:maxLinha,marcas:marcasLinha,formatar:formatarEixoLinha} = escalaLinhas(valoresLinha, linhas.length>0 && linhas.every(ehPercentual));
  const linhaX = (i: number) => 76 + (periodos.length > 1 ? i/(periodos.length-1) : .5)*700;
  const linhaY = (v: number) => 340-(v-minLinha)/(maxLinha-minLinha)*300;
  const metricasComparacao = ["1.2.2", "1.2.5"].includes(indicador.indicador_id);
  const comparacaoCompleta = linhas.filter(d => !metricasComparacao || !metricaUFAtual || d.metrica === metricaUFAtual);
  const comparacao = tipo === "linhas" && graficoTemporal
    ? comparacaoCompleta
    : registrosMaisRecentes(comparacaoCompleta);
  // Ativa agrupamento apenas quando existem diferentes categorias e séries
  // repetidas nas mesmas categorias. Gráficos por UF sem essa estrutura ficam iguais.
  const agrupadas = tipo === "barras" && !metricasComparacao &&
    new Set(comparacao.map(d => d.categoria_recorte.trim()).filter(Boolean)).size > 1 &&
    new Set(comparacao.map(d => d.serie_subrecorte.trim()).filter(Boolean)).size > 1 &&
    comparacao.some((d,i) => comparacao.some((outro,j) => i !== j &&
      d.categoria_recorte.trim() !== "" && d.categoria_recorte === outro.categoria_recorte &&
      d.serie_subrecorte.trim() !== "" && outro.serie_subrecorte.trim() !== "" &&
      d.serie_subrecorte !== outro.serie_subrecorte));
  // Séries distintas também devem ser agrupadas quando as categorias não coincidem,
  // como "Brancos/Negros" (Homens) e "Brancas/Negras" (Mulheres).
  const seriesDistintas = new Set(comparacao.map(d=>d.serie_subrecorte.trim()).filter(Boolean));
  const categoriasPreenchidas = comparacao.every(d=>d.categoria_recorte.trim()!=="");
  const agruparSeriesSeparadas = tipo === "barras" && !metricasComparacao && !agrupadas &&
    seriesDistintas.size > 1 && categoriasPreenchidas &&
    new Set(comparacao.map(d=>d.categoria_recorte.trim())).size > 1;
  // Detecta a dimensão que realmente varia: UFs, categorias, séries ou períodos.
  // Território fixo (ex.: Rio de Janeiro) não deve substituir nomes das categorias.
  const distintos = (campo: (d: DadoEixo01) => string) =>
    new Set(comparacao.map(d => campo(d).trim()).filter(Boolean)).size;
  const variosTerritorios = distintos(d => d.territorio) > 1;
  const variasCategorias = distintos(d => d.categoria_recorte) > 1;
  const variasSeries = distintos(d => d.serie_subrecorte) > 1;
  const rotuloBarra = (d: DadoEixo01) => {
    if (variosTerritorios) return d.territorio.trim() || d.categoria_recorte || d.serie_subrecorte || d.periodo;
    if (variasCategorias) {
      const categoria = d.categoria_recorte || d.serie_subrecorte || d.periodo;
      // Só acrescenta Série quando houver categorias repetidas entre séries distintas.
      const repetida = variasSeries && comparacao.some(outro =>
        outro !== d && outro.categoria_recorte === d.categoria_recorte &&
        outro.serie_subrecorte !== d.serie_subrecorte
      );
      return repetida && d.serie_subrecorte ? `${categoria} · ${d.serie_subrecorte}` : categoria;
    }
    if (variasSeries) return d.serie_subrecorte || d.categoria_recorte || d.periodo;
    if (distintos(d => d.periodo) > 1) return exibirPeriodo(d.periodo);
    return d.categoria_recorte || d.serie_subrecorte || d.territorio.trim() || exibirPeriodo(d.periodo);
  };
  // Ordena pela dimensão efetivamente exibida, e não por uma categoria fixa
  // que pode conter o sexo enquanto a faixa etária está na série.
  const categoriasParaOrdenar = comparacao.map(rotuloBarra);
  const faixasEtariasBarras = categoriasParaOrdenar.some(nome=>inicioFaixaEtaria(nome)!==null) &&
    (categoriasParaOrdenar.every(nome=>inicioFaixaEtaria(nome)!==null || categoriaSemIdade(nome)) ||
     /faixa\s+et[aá]ria|idade/i.test(indicador.titulo));
  const ordered = [...comparacao].sort((a,b)=>compararCategoriasGrafico(rotuloBarra(a),rotuloBarra(b),Number(a.valor),Number(b.valor),faixasEtariasBarras,indicador.indicador_id==="2.1.92",indicador.indicador_id));
  const max = Math.max(1,...ordered.map(d => Math.abs(valorExibicao(d))));
  const avisos = Array.from(new Set(validos.filter(d => d.situacao && d.situacao !== "conferido").map(d => d.situacao)));
  const serieX = tipo === "linhas" || tipo === "barras_populacao";
  const barrasVerticais = tipo === "barras" || tipo === "barras_uf" || tipo === "barras_populacao";
  const horizontaisAgrupadas = !barrasVerticais && comparacao.every(d=>d.categoria_recorte.trim() && d.serie_subrecorte.trim()) &&
    comparacao.some(d=>comparacao.some(outro=>d.categoria_recorte.trim()===outro.categoria_recorte.trim() && d.territorio===outro.territorio && d.periodo===outro.periodo && d.metrica===outro.metrica && d.unidade_dado===outro.unidade_dado && d.serie_subrecorte.trim()!==outro.serie_subrecorte.trim()));
  const coresBarras = coresPorCategoria(ordered.map(rotuloBarra));
  const coresLinhas = coresPorCategoria(seriesLinha);
  const maiorValorVertical = Math.max(0, ...ordered.map(d => Math.abs(valorExibicao(d))));
  // Taxas por 100 mil habitantes podem ser menores que 1. Nesses casos,
  // usar teto 1 evita barras quase invisíveis no intervalo artificial 0–4.
  const escalaTaxaUF = indicador.indicador_id === "1.2.2" && /taxa/i.test(metricaUFAtual ?? "");
  const maxVertical = escalaTaxaUF && maiorValorVertical <= 1
    ? 1
    : passoEixo(maiorValorVertical) * 4;
  return (
    <div className="radar-dynamic-view">
      {aba === "grafico" && metricasComparacao && <div className="radar-view-controls">
        {metricasUF.map(m => <button type="button" key={m} className={metricaUFAtual === m ? "active" : ""} onClick={() => setMetricaUF(m)}>{m}</button>)}
        <button type="button" onClick={() => setOrdem(v => v === "maior" ? "menor" : "maior")}>Ordenar: {ordem === "maior" ? "maiores" : "menores"}</button>
      </div>}
      {serieX && aba === "grafico" && !graficoIdades && <div className={`radar-view-legend${indicador.indicador_id==="8.4.3"?" radar-legend-compact":""}`}>
        {seriesLinha.map((serie, i) => {
          const cor = coresLinhas[i];
          return <span key={serie} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
            <i aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, flexShrink: 0, borderRadius: "50%", backgroundColor: cor }} />
            {indicador.indicador_id==="8.4.3" ? (/^(?:mulheres?|feminino)$/i.test(serie.trim())?"Mulheres":/^(?:homens?|masculino)$/i.test(serie.trim())?"Homens":serie) : serie}
          </span>;
        })}
      </div>}
      {aba === "grafico" && graficoTemporal && <div className="radar-line-wrap"><svg viewBox="0 0 820 380" className="radar-eixo-linechart" role="img"
        aria-label={`Evolução de ${indicador.titulo}`}>
        {marcasLinha.map(v => {
          return <g key={v}><line x1="76" x2="776" y1={linhaY(v)} y2={linhaY(v)} stroke="#e8e0ec" />
            <text x="65" y={linhaY(v)+5} fontSize="12" textAnchor="end" fill="#53657c">{formatarEixoLinha(v)}</text></g>;
        })}
        {periodos.map((p,i) => {
          const mes = identificarMes(p);
          const rotulo = mes && mesesNoMesmoAno ? MESES_CURTOS[mes.mes - 1] : exibirPeriodo(p);
          return <text key={p} x={linhaX(i)} y="367" fontSize="12" textAnchor="middle" fill="#53657c">{rotulo}</text>;
        })}
        {seriesLinha.map((serie,i) => {
          const cor = coresLinhas[i];
          const coords = periodos.map((p,j) => {
            const d = linhas.find(x => exibirPeriodo(x.periodo) === p && nomeSerie(x) === serie);
            if (!d) return null;
            return { x: linhaX(j), y: linhaY(valorExibicao(d)), label: fmt(d), periodo: p };
          }).filter((x): x is {x:number;y:number;label:string;periodo:string} => x !== null);
          return <g key={serie}>{coords.length>1 && <polyline points={coords.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke={cor} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="radar-animated-line" pathLength={1} />}
            {coords.map((p,j)=><circle key={j} cx={p.x} cy={p.y} r="4.5" fill={cor} stroke="white" strokeWidth="1.2" tabIndex={0}
              aria-label={`${exibirPeriodo(p.periodo)}, ${serie}: ${p.label}`}
              onMouseEnter={() => setPontoAtivo({periodo:p.periodo,serie,valor:p.label,cor,x:p.x,y:p.y})}
              onMouseLeave={() => setPontoAtivo(null)}
              onFocus={() => setPontoAtivo({periodo:p.periodo,serie,valor:p.label,cor,x:p.x,y:p.y})}
              onBlur={() => setPontoAtivo(null)}>
              
            </circle>)}
          </g>;
        })}
      </svg>
      {pontoAtivo && <div className="radar-line-point-tooltip" role="status" style={{left:`${pontoAtivo.x/820*100}%`,top:`${pontoAtivo.y/380*100}%`}}>
        <span><i style={{background:pontoAtivo.cor}} />{pontoAtivo.serie}</span>
        <strong>{exibirPeriodo(pontoAtivo.periodo)}</strong>
        <b>{pontoAtivo.valor}</b>
      </div>}
      </div>}

      {graficoIdades && <>{dadosPopulacao&&<div className="radar-history-values">{dadosPopulacao.totais.map((d,i)=><div key={i}><small>{d.serie_subrecorte} · Total</small><strong>{fmt(d)}</strong></div>)}</div>}{(dadosPopulacao?.idades??linhasOriginais).some(d=>inicioFaixaEtaria(d.categoria_recorte)!==null)?<GraficoColunasPorIdade dados={(dadosPopulacao?.idades??linhasOriginais).filter(d=>inicioFaixaEtaria(d.categoria_recorte)!==null)} formatar={fmt}/>:null}</>}
      {aba === "grafico" && !graficoTemporal && !graficoIdades && <>
        {tipo === "linhas" && <p style={{marginBottom:12}}>Comparação dos valores disponíveis.</p>}
        {/* A métrica só é filtrada para a comparação por UF. */}
        {horizontaisAgrupadas ? (
          <GraficoHorizontalAgrupado dados={comparacao} titulo={indicador.titulo} formatar={fmt} />
        ) : agrupadas ? (
          <GraficoBarrasAgrupadas dados={comparacao} titulo={indicador.titulo} />
        ) : agruparSeriesSeparadas ? (
          <GraficoBarrasSeparadasPorSerie dados={comparacao} titulo={indicador.titulo} />
        ) : barrasVerticais ? (
          <div className="radar-vertical-scroll" role="region" aria-label={`Comparação em barras verticais: ${indicador.titulo}`} tabIndex={0}>
            <div className="radar-vertical-chart" >
              <div className="radar-vertical-plot">
                {[0,1,2,3,4].map(tick => (
                  <div className="radar-vertical-gridline" key={tick} style={{bottom:`${tick*25}%`}}>
                    <span>{(maxVertical*tick/4).toLocaleString("pt-BR",{maximumFractionDigits: escalaTaxaUF && maxVertical === 1 ? 2 : 0})}</span>
                  </div>
                ))}
                <div className="radar-vertical-columns">
                  {ordered.map((d,i) => {
                    const nome = rotuloBarra(d);
                    const valor = Math.abs(valorExibicao(d));
                    return <div className="radar-vertical-item" key={`${d.id_indicador}-${i}`}>
                      <BarraComTooltip className="radar-vertical-bar"
                        style={{height:`${valor/maxVertical*100}%`,background:coresBarras[metricasComparacao ? 0 : i%coresBarras.length]}}
                        cor={coresBarras[metricasComparacao ? 0 : i%coresBarras.length]}
                        serie={nome} categoria={d.periodo ? `Período: ${exibirPeriodo(d.periodo)}` : undefined} valor={fmt(d)} ariaLabel={`${nome}, ${exibirPeriodo(d.periodo)}: ${fmt(d)}`} />
                      <span className="radar-vertical-label" title={nome}>{nome}</span>
                    </div>;
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="radar-horizontal-chart" role="region" aria-label={`Comparação em barras horizontais: ${indicador.titulo}`}>
            <div className="radar-horizontal-axis" aria-hidden="true">
              {[0,1,2,3,4].map(t => <span key={t}>{(maxVertical*t/4).toLocaleString("pt-BR", {maximumFractionDigits:maxVertical<=10?2:0})}</span>)}
            </div>
            <div className="radar-horizontal-list">
              {ordered.map((d,i) => {
                const nome = rotuloBarra(d);
                const valor = Math.abs(valorExibicao(d));
                const cor = coresBarras[metricasComparacao ? 0 : i % coresBarras.length];
                return <div className="radar-horizontal-row" key={`${d.periodo}-${d.categoria_recorte}-${d.serie_subrecorte}-${i}`}>
                  <div className="radar-horizontal-meta">
                    <span title={nome}>{nome}</span>
                    <strong>{fmt(d)}</strong>
                  </div>
                  <div className="radar-horizontal-track">
                    {[0,1,2,3,4].map(t => <i key={t} className="radar-horizontal-gridline" style={{left:`${t*25}%`}} />)}
                    <BarraComTooltip className="radar-horizontal-bar"
                      style={{width:`${Math.max(0,valor/maxVertical*100)}%`,backgroundColor:cor}}
                      cor={cor} serie={nome} categoria={d.periodo ? `Período: ${exibirPeriodo(d.periodo)}` : undefined}
                      valor={fmt(d)} ariaLabel={`${nome}, ${exibirPeriodo(d.periodo)}: ${fmt(d)}`} />
                  </div>
                </div>;
              })}
            </div>
          </div>
        )}</>}
      {aba === "tabela" && <TabelaRegistros dados={registros} formatar={fmt}/>}
      {avisos.length > 0 && <p className="radar-data-notice">Alguns registros ainda exigem conferência de fonte, escala ou total. Consulte a documentação antes de utilizar esses dados como definitivos.</p>}
    </div>
  );
}

function tituloPublico(titulo: string) {
  const nome = titulo.replace(/^\s*\d+(?:\.\d+)*(?:-\d+)?\s*[-–—:]?\s*/, "").trim();
  return /dados em texto corrido/i.test(nome) ? "Desigualdade de gênero no mundo" : nome;
}

export default function RadarClient({
  indicadores,
  dadosEixo01,
}: {
  indicadores: (Indicador & { tema?: string; status_publicacao?: string; tipo_visualizacao?: string; atualizado_em?: string })[];
  dadosEixo01: DadoEixo01[];
}) {
  const carregando = false;
  const erro = "";
  const erroDados = "";
  const carregandoDados = false;
  const [tema, setTema] = useState(temas[0]);
  const [indicadorId, setIndicadorId] = useState("");
  const [abaVisualizacao, setAbaVisualizacao] = useState<"grafico" | "tabela">("grafico");
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [alturaMenu, setAlturaMenu] = useState(320);
  const [abrirMenuAcima, setAbrirMenuAcima] = useState(true);
  const [buscaIndicador, setBuscaIndicador] = useState("");
  const [catalogoAberto, setCatalogoAberto] = useState(false);
  const [buscaCatalogo, setBuscaCatalogo] = useState("");
  const [eixoCatalogo, setEixoCatalogo] = useState("todos");
  const buscaCatalogoRef = useRef<HTMLInputElement>(null);
  const fecharCatalogoRef = useRef<HTMLButtonElement>(null);
  const abrirCatalogoRef = useRef<HTMLButtonElement>(null);
  const seletorRef = useRef<HTMLDivElement>(null);
  const gatilhoRef = useRef<HTMLButtonElement>(null);
  const buscaRef = useRef<HTMLInputElement>(null);

  const indicadoresDoTema = useMemo(() =>
    indicadores.filter(item =>
      String(item.tema ?? "").toLocaleLowerCase("pt-BR") === tema.toLocaleLowerCase("pt-BR")
    ).sort((a, b) => a.indicador_id.localeCompare(b.indicador_id, "pt-BR", { numeric: true, sensitivity: "base" })), [indicadores, tema],
  );
  const selecionado = indicadoresDoTema.find(item => item.indicador_id === indicadorId);
  const dataExtracao = formatarDataExtracao(selecionado?.data_extracao);
  const tipoSelecionado=selecionado?tipoIndicador(selecionado):"";
  const temDadosPublicados=!!selecionado&&dadosEixo01.some(d=>d.id_indicador===selecionado.indicador_id);
  const dadosContingencia=selecionado&&tipoSelecionado==="tabela"&&!temDadosPublicados
    ? TABELAS_CULTURA_REVISAO.filter(d=>d.id_indicador===selecionado.indicador_id):[];
  const usandoContingencia=dadosContingencia.length>0;
  const dadosVisualizacao=usandoContingencia?[...dadosEixo01,...dadosContingencia]:dadosEixo01;
  const cardSelecionado=ehCard(tipoSelecionado);
  const cardTemNumeros=cardSelecionado&&dadosEixo01.some(d=>d.id_indicador===selecionado?.indicador_id&&dadoNumericoCard(d));
  const exibirAbas=tipoSelecionado!=="tabela"&&selecionado?.indicador_id!=="11.1.3"&&(!cardSelecionado||cardTemNumeros);

  const indicadoresCatalogo = useMemo(() => {
    const normalizar = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
    const busca = normalizar(buscaCatalogo.trim());
    return indicadores.filter(item => {
      const eixo = String(item.tema ?? "");
      if (eixoCatalogo !== "todos" && normalizar(eixo) !== normalizar(eixoCatalogo)) return false;
      return !busca || normalizar([tituloPublico(item.titulo), item.indicador_id, eixo, (item.descricao ?? "").replace(tagsFormatacao, "")].join(" ")).includes(busca);
    }).sort((a, b) => {
      const porCodigo = a.indicador_id.localeCompare(b.indicador_id, "pt-BR", {numeric:true});
      return porCodigo || tituloPublico(a.titulo).localeCompare(tituloPublico(b.titulo),"pt-BR");
    });
  }, [indicadores, buscaCatalogo, eixoCatalogo]);

  useEffect(() => {
    if (!catalogoAberto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (window.matchMedia("(pointer: coarse)").matches) {
      fecharCatalogoRef.current?.focus({ preventScroll: true });
    } else {
      buscaCatalogoRef.current?.focus({ preventScroll: true });
    }
    const fecharEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCatalogoAberto(false);
    };
    document.addEventListener("keydown", fecharEscape);
    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener("keydown", fecharEscape);
      abrirCatalogoRef.current?.focus({preventScroll:true});
    };
  }, [catalogoAberto]);

  function abrirCatalogo() {
    setBuscaCatalogo("");
    setEixoCatalogo("todos");
    setSeletorAberto(false);
    setCatalogoAberto(true);
  }

  function escolherNoCatalogo(item: Indicador & {tema?: string}) {
    const eixo = temas.find(t => t.toLocaleLowerCase("pt-BR") === String(item.tema ?? "").toLocaleLowerCase("pt-BR"));
    if (!eixo) return;
    setTema(eixo);
    setIndicadorId(item.indicador_id);
    setAbaVisualizacao("grafico");
    setBuscaIndicador("");
    setSeletorAberto(false);
    setCatalogoAberto(false);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => document.getElementById("indicador-conteudo")?.scrollIntoView({behavior:"smooth",block:"start"}));
    });
  }

  const indicadoresFiltrados = useMemo(() => {
    const busca = buscaIndicador.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
    return indicadoresDoTema.filter(item =>
      tituloPublico(item.titulo).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").includes(busca)
    );
  }, [indicadoresDoTema, buscaIndicador]);
  useEffect(() => {
    if (!seletorAberto) return;
    const fecharFora = (event: PointerEvent) => {
      if (seletorRef.current && !seletorRef.current.contains(event.target as Node)) setSeletorAberto(false);
    };
    const fecharEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSeletorAberto(false);
    };
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", fecharEscape);
    return () => {
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", fecharEscape);
    };
  }, [seletorAberto]);
  useEffect(() => {
    if (!seletorAberto) return;
    const reposicionar = () => {
      const retangulo = gatilhoRef.current?.getBoundingClientRect();
      if (!retangulo) return;
      const viewport = window.visualViewport;
      const topo = viewport?.offsetTop ?? 0;
      const base = topo + (viewport?.height ?? window.innerHeight);
      const espacoAcima = retangulo.top - topo - 12;
      const espacoAbaixo = base - retangulo.bottom - 12;
      const acima = espacoAcima >= 220 || espacoAcima >= espacoAbaixo;
      setAbrirMenuAcima(acima);
      setAlturaMenu(Math.max(100, Math.min(390, acima ? espacoAcima : espacoAbaixo)));
    };
    reposicionar();
    window.addEventListener("resize", reposicionar);
    window.addEventListener("scroll", reposicionar, true);
    window.visualViewport?.addEventListener("resize", reposicionar);
    window.visualViewport?.addEventListener("scroll", reposicionar);
    return () => {
      window.removeEventListener("resize", reposicionar);
      window.removeEventListener("scroll", reposicionar, true);
      window.visualViewport?.removeEventListener("resize", reposicionar);
      window.visualViewport?.removeEventListener("scroll", reposicionar);
    };
  }, [seletorAberto]);
  useEffect(() => {
    if (seletorAberto && !window.matchMedia("(pointer: coarse)").matches) {
      buscaRef.current?.focus({ preventScroll: true });
    }
  }, [seletorAberto]);
  function selecionarTema(novoTema: string) {
    setTema(novoTema);
    setIndicadorId("");
    setAbaVisualizacao("grafico");
    setSeletorAberto(false);
    setBuscaIndicador("");
  }

  return (
    <main>
      <header className="intro portal-hero" id="inicio">
        <div className="intro-content">
          <a className="portal-brand" href="#inicio" aria-label="Mapa da Mulher Carioca - início">
            <img className="spm-official-logo" src="/logo-prefeitura-mulheres.svg" alt="Prefeitura Rio — Políticas para Mulheres e Cuidados" width={300} height={75} />
          </a>
          <h1 className="portal-title" aria-label="Mapa da Mulher Carioca">
            <img className="portal-title-art" src="/titulo-mapa.png" alt="Mapa da Mulher Carioca" width={484} height={321} fetchPriority="high" loading="eager" />
          </h1>
          <p>Indicadores e informações sobre as mulheres da cidade do Rio de Janeiro, reunidos para compreender desigualdades e fortalecer as políticas públicas.</p>
          <div className="portal-hero-actions">
            <a className="portal-hero-button" href="#dados">
              <span>Explorar os dados</span>
              <span className="portal-hero-button-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 9 7 7 7-7" /></svg></span>
            </a>
            <a className="portal-hero-button" href="/conheca-a-secretaria">
              <span>Conheça a Secretaria</span>
              <span className="portal-hero-button-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg></span>
            </a>
          </div>
        </div>
      </header>
      <div className="portal-divider portal-divider-top" aria-hidden="true" />
      <section className="dashboard" id="dados">
        <aside className="sidebar">
          <p id="radar-eixos-titulo">Eixos temáticos</p>
          <div className="theme-list" role="group" aria-labelledby="radar-eixos-titulo">
            {temas.map((item, index) => (
              <button type="button" className={tema === item ? "active" : ""}
                aria-pressed={tema === item} onClick={() => selecionarTema(item)} key={item}>
                <span>{String(index + 1).padStart(2, "0")}.</span>
                {tituloEixo(item)}
              </button>
            ))}
          </div>
          <div className="sidebar-catalogo">
            <button ref={abrirCatalogoRef} type="button" className="sidebar-catalogo-btn" onClick={abrirCatalogo} aria-haspopup="dialog">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /><path d="M8 10.5h5" />
              </svg>
              Todos os indicadores
            </button>
          </div>
          <div className="source-note"><i>↗</i>
            <p><b>Dados abertos</b><br />Consulte as fontes de cada indicador publicado.</p>
          </div>
        </aside>
        <div className="content">
          <div className="section-title portal-axis-title">
            <div>
              <p>MAPA DA MULHER CARIOCA</p>
              <h2>{String(temas.indexOf(tema) + 1).padStart(2, "0")}. {tituloEixo(tema)}</h2>
            </div>
          </div>

          <section className="radar-explorer" aria-label="Explorar indicadores do eixo">
            <div className="radar-explorer-heading">
              <div>
                <span>EXPLORE OS DADOS</span>
                <h3>Indicadores de {tituloEixo(tema)}</h3>
              </div>
            </div>
            {carregando ? (
              <div className="care-state">Carregando indicadores…</div>
            ) : erro ? (
              <div className="care-state error">{erro}</div>
            ) : indicadoresDoTema.length === 0 && tema !== "Visão geral" ? (
              <div className="care-state">Os indicadores deste eixo ainda não foram publicados.</div>
            ) : (
              <>
                <div className="radar-indicator-select" ref={seletorRef}>
                  <span className="radar-select-label">SELECIONE UM INDICADOR</span>
                  <button type="button" ref={gatilhoRef} className={`radar-select-trigger${seletorAberto ? " is-open" : ""}`}
                    aria-haspopup="listbox" aria-expanded={seletorAberto} aria-controls="radar-indicator-options"
                    onClick={() => { setBuscaIndicador(""); setSeletorAberto(aberto => !aberto); }}>
                    <span>{selecionado ? tituloPublico(selecionado.titulo) : "Escolha um indicador"}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  {seletorAberto && (
                    <div className={`radar-select-menu${abrirMenuAcima ? " opens-up" : ""}`} style={{ maxHeight: alturaMenu }}>
                      <div className="radar-select-search">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                        </svg>
                        <input ref={buscaRef} type="search" value={buscaIndicador}
                          aria-label="Buscar indicador" placeholder="Buscar indicador pelo nome..."
                          onChange={event => setBuscaIndicador(event.target.value)} />
                      </div>
                      <div id="radar-indicator-options" className="radar-select-options" role="listbox" aria-label="Indicadores disponíveis">
                        {indicadoresFiltrados.map(item => (
                          <button type="button" role="option" key={item.indicador_id}
                            aria-selected={indicadorId === item.indicador_id}
                            className={`radar-select-option${indicadorId === item.indicador_id ? " selected" : ""}`}
                            onClick={() => { setIndicadorId(item.indicador_id); setAbaVisualizacao("grafico"); setSeletorAberto(false); setBuscaIndicador(""); }}>
                            <span>{tituloPublico(item.titulo)}</span>
                            {indicadorId === item.indicador_id && <span className="radar-option-check" aria-hidden="true">✓</span>}
                          </button>
                        ))}
                        {indicadoresFiltrados.length === 0 && (
                          <div className="radar-select-empty">Nenhum indicador encontrado.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {!carregando && !erro && selecionado && (
            <section className="radar-explorer" aria-label="Dados do indicador selecionado">
                  <article className="panel wide radar-indicator">
                    <div className="panel-head">
                      <div>
                        <h3>{tituloPublico(selecionado.titulo)}</h3>
                        {selecionado.descricao?.trim() && <p className="radar-indicator-description"><TextoFormatado texto={selecionado.descricao} /></p>}
                      </div>
                    </div>
                    <div className="radar-indicator-tags">
                      <span>{selecionado.tema === "Visão geral" ? "Radar de Dados" : selecionado.tema}</span>
                      {(() => {
                        const territorios = Array.from(new Set(dadosVisualizacao
                          .filter(d => d.id_indicador === selecionado.indicador_id)
                          .map(d => d.territorio?.trim())
                          .filter((t): t is string => Boolean(t))));
                        if (territorios.length > 2) {
                          return <span>{territorios.length} territórios</span>;
                        }
                        return territorios.map(t => <span key={t}>{exibirTerritorio(t)}</span>);
                      })()}
                    </div>
                    <div id="radar-periodo-tags" style={{display:"flex",alignItems:"center",marginTop:8}} />
                    {exibirAbas && <div className="radar-indicator-tabs" role="tablist" aria-label="Visualização dos dados">
                      <button type="button" role="tab" id="indicador-aba-grafico" aria-controls="indicador-conteudo" aria-selected={abaVisualizacao === "grafico"}
                        className={abaVisualizacao === "grafico" ? "active" : ""} onClick={() => setAbaVisualizacao("grafico")}>{cardSelecionado?"Cards":"Gráfico"}</button>
                      <button type="button" role="tab" id="indicador-aba-tabela" aria-controls="indicador-conteudo" aria-selected={abaVisualizacao === "tabela"}
                        className={abaVisualizacao === "tabela" ? "active" : ""} onClick={() => setAbaVisualizacao("tabela")}>Tabela</button>
                    </div>}
                    <div className="radar-indicator-preview" id="indicador-conteudo" role={exibirAbas?"tabpanel":undefined} aria-labelledby={exibirAbas?(abaVisualizacao==="grafico"?"indicador-aba-grafico":"indicador-aba-tabela"):undefined} key={`${selecionado.indicador_id}-${abaVisualizacao}`}>
                      {(cardSelecionado||temDadosPublicados||usandoContingencia) ? (
                        <>
                          {usandoContingencia&&<p className="radar-history-note">Dados da base editorial fornecida em 08/12/2026, apresentados enquanto não há registros deste indicador disponíveis na consulta ao BigQuery.</p>}
                          <VisualizacaoComPeriodo indicador={selecionado} dados={dadosVisualizacao} aba={abaVisualizacao} indicadores={indicadores} />
                        </>
                      ) : (
                        <div className="radar-chart-empty" role="status">
                          <div className="radar-chart-grid" aria-hidden="true" />
                          <div className="radar-chart-message">
                            <strong>{carregandoDados ? "Carregando dados…" : erroDados || "Dados ainda não disponíveis"}</strong>
                            <p>A visualização aparecerá quando os dados deste indicador estiverem publicados.</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className={`radar-indicator-footer${dataExtracao ? " radar-indicator-footer-with-extraction" : ""}`}>
                      <div>
                        <strong>Fonte</strong>
                        {selecionado.link_fonte ? (
                          <p><a href={selecionado.link_fonte} target="_blank" rel="noopener noreferrer" className="radar-source-direct">
                            <TextoFormatado texto={selecionado.fonte?.trim() || "Abrir fonte original"} /> ↗
                          </a></p>
                        ) : (
                          <p><TextoFormatado texto={selecionado.fonte?.trim() || "Fonte não cadastrada"} /></p>
                        )}
                      </div>
                      {dataExtracao && (
                        <div><strong>Data de extração</strong><p>{dataExtracao}</p></div>
                      )}
                      <div>
                        <strong>Última atualização do indicador</strong>
                        <p>{selecionado.atualizado_em
                          ? new Date(selecionado.atualizado_em.replace(" ", "T").replace(/(\+00(:00)?|Z)?$/, "Z")).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" })
                          : "Data ainda não registrada no BigQuery"}</p>
                      </div>
                      {selecionado.observacoes && (
                        <div className="radar-indicator-footer-note"><strong>Nota metodológica</strong><p><TextoFormatado texto={selecionado.observacoes} /></p></div>
                      )}
                    </div>
                  </article>
            </section>
          )}

          <section className="radar-overview" aria-label={`Painel de infográficos de ${tituloEixo(tema)}`}>
            <InfograficoCanva eixo={tema} titulo={tituloEixo(tema)} />
          </section>
        </div>
      </section>
      {catalogoAberto && (
        <div className="catalogo-backdrop" onMouseDown={event => {if(event.target===event.currentTarget)setCatalogoAberto(false);}}>
          <section className="catalogo-modal" role="dialog" aria-modal="true" aria-labelledby="catalogo-titulo">
            <div className="catalogo-header">
              <div>
                <span>CONSULTA RÁPIDA</span>
                <h2 id="catalogo-titulo">Todos os indicadores</h2>
                <p>Encontre um indicador em qualquer eixo e abra diretamente sua visualização.</p>
              </div>
              <button type="button" className="catalogo-close" ref={fecharCatalogoRef} aria-label="Fechar todos os indicadores" onClick={() => setCatalogoAberto(false)}>×</button>
            </div>
            <div className="catalogo-controls">
              <label className="catalogo-search">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
                <input ref={buscaCatalogoRef} type="search" value={buscaCatalogo}
                  onChange={event => setBuscaCatalogo(event.target.value)}
                  placeholder="Buscar pelo nome, assunto ou código..." aria-label="Buscar em todos os indicadores" />
              </label>
              <label className="catalogo-eixo-label">
                <span>Eixo temático</span>
                <select value={eixoCatalogo} onChange={event => setEixoCatalogo(event.target.value)}>
                  <option value="todos">Todos os eixos</option>
                  {temas.map(eixo => <option key={eixo} value={eixo}>{tituloEixo(eixo)}</option>)}
                </select>
              </label>
            </div>
            <div className="catalogo-summary" aria-live="polite">
              {indicadoresCatalogo.length} {indicadoresCatalogo.length === 1 ? "indicador encontrado" : "indicadores encontrados"}
              {(buscaCatalogo || eixoCatalogo !== "todos") && (
                <button type="button" onClick={() => {setBuscaCatalogo("");setEixoCatalogo("todos");}}>Limpar filtros</button>
              )}
            </div>
            <div className="catalogo-results">
              {indicadoresCatalogo.length === 0 ? (
                <div className="catalogo-empty">Nenhum indicador encontrado. Tente outro termo ou selecione todos os eixos.</div>
              ) : (
                temas.map(eixo => {
                  const itens = indicadoresCatalogo.filter(item => String(item.tema ?? "").toLocaleLowerCase("pt-BR") === eixo.toLocaleLowerCase("pt-BR"));
                  if (!itens.length) return null;
                  return <div className="catalogo-group" key={eixo}>
                    <h3>{tituloEixo(eixo)} <span>{itens.length}</span></h3>
                    {itens.map(item => (
                      <button type="button" className="catalogo-item" key={item.indicador_id} onClick={() => escolherNoCatalogo(item)}>
                        <span className="catalogo-item-info">
                          <strong>{tituloPublico(item.titulo)}</strong>
                          <small>{item.periodo ? `Período: ${item.periodo}` : "Abrir visualização do indicador"}</small>
                        </span>
                        <span className="catalogo-item-arrow" aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>;
                })
              )}
            </div>
          </section>
        </div>
      )}
      <div className="portal-divider portal-divider-bottom" aria-hidden="true" />
      <footer id="sobre" className="portal-footer">
        <div><b>MAPA DA<br />MULHER CARIOCA</b></div>
        <p>Uma iniciativa da Secretaria Especial de Políticas para Mulheres e Cuidados da Prefeitura do Rio.</p>
        <div className="footer-links">
          <a href="#dados">Metodologia</a>
          <a href="#dados">Fontes dos dados</a>
          <a href="#inicio">Voltar ao topo ↑</a>
        </div>
      </footer>
    </main>
  );
}

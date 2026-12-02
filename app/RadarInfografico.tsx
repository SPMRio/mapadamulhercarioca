import pictogramas from "./radar-pictogramas.json";

type NomeIcone = keyof typeof pictogramas;

function IconeRadar({ nome, cor, classe, largura }: {
  nome: NomeIcone;
  cor?: string;
  classe?: string;
  largura?: number;
}) {
  const { viewBox, d } = pictogramas[nome];
  return (
    <svg className={classe} width={largura} viewBox={viewBox} aria-hidden="true" focusable="false">
      <path d={d} fill={cor ?? "currentColor"} fillRule="evenodd" />
    </svg>
  );
}

function PessoasIlustradas({ compacta = false }: { compacta?: boolean }) {
  return <div className="ri-people-art" aria-hidden="true">
    <IconeRadar nome="mulher" cor="#6d2dad" largura={compacta ? 26 : 40} />
    <IconeRadar nome="pessoa" cor="#42b9eb" largura={compacta ? 26 : 40} />
  </div>;
}

function MundoIlustrado() {
  return (
    <svg className="ri-world-art ri-world-flag" viewBox={pictogramas.bandeira.viewBox} aria-hidden="true">
      <g transform={`translate(${pictogramas.bandeira.viewBox.split(" ")[2]} 0) scale(-1 1)`}>
        <path d={pictogramas.bandeira.d} fill="currentColor" fillRule="evenodd" />
      </g>
      <svg x="34%" y="8%" width="52%" height="24%" viewBox={pictogramas.mapa.viewBox}>
        <path d={pictogramas.mapa.d} fill="white" fillRule="evenodd" />
      </svg>
    </svg>
  );
}

function MulheresIlustradas() {
  return <div className="ri-women-art" aria-hidden="true">
    {["#c488f4", "#c488f4", "#6d2dad", "#c488f4"].map((cor, i) => (
      <IconeRadar key={i} nome="mulher" cor={cor} largura={31} />
    ))}
  </div>;
}

function RelogiosIlustrados() {
  return <div className="ri-clocks" aria-hidden="true">
    {Array.from({ length: 6 }, (_, i) => <IconeRadar key={i} nome="relogio" cor="#eceded" largura={24} />)}
  </div>;
}

function Stat({ valor, legenda }: { valor: string; legenda: string }) {
  return <div className="ri-stat"><strong>{valor}</strong><span>{legenda}</span></div>;
}
export default function RadarInfografico() {
  return (
    <div className="ri-root" aria-label="Infográfico do Radar de Dados: panorama de gênero">
      <div className="ri-heading">
        <div><span className="ri-kicker">PANORAMA DE GÊNERO</span><h3>Infográfico | Radar de Dados</h3></div>
        <p>Mundo, Brasil e Rio de Janeiro em perspectiva</p>
      </div>
      <div className="ri-top-grid">
        <article className="ri-card ri-world">
          <h4 className="ri-world-title">ÍNDICE GLOBAL DE DISPARIDADE DE GÊNERO</h4>
          <div className="ri-world-body">
            <div className="ri-world-copy">
              <span className="ri-world-country">BRASIL</span>
              <div className="ri-world-rank"><strong>70º</strong><p>País no mundo</p></div>
              <div className="ri-world-rank"><strong>16º</strong><p>País na América Latina</p></div>
            </div>
            <MundoIlustrado />
          </div>
          <small className="ri-world-source">Fonte: Global Gender Gap Report 2024, World Economic Forum</small>
        </article>
        <article className="ri-card ri-pop-unificada">
          <h4 className="ri-pop-title">POPULAÇÃO</h4>
          <div className="ri-pop-unificada-grid">
            <section className="ri-pop-br" aria-label="População do Brasil">
              <span className="ri-pop-local"><IconeRadar nome="local" cor="#42b9eb" largura={13} /> BRASIL</span>
              <div className="ri-pop-icons" aria-hidden="true">
                <IconeRadar nome="mulher" cor="#6d2dad" />
                <IconeRadar nome="pessoa" cor="#42b9eb" />
              </div>
              <div className="ri-pop-numbers">
                <div><strong>51,5%</strong><span>Mulheres</span></div>
                <div><strong>48,5%</strong><span>Homens</span></div>
              </div>
            </section>
            <section className="ri-pop-rj" aria-label="População do município do Rio de Janeiro">
              <span className="ri-pop-local"><IconeRadar nome="local" cor="#42b9eb" largura={13} /> MUNICÍPIO DO RIO</span>
              <div className="ri-rj-sex" role="group" aria-label="Mulheres 53,2%; homens 46,8%"><div><span>Mulheres</span><b>53,2%</b></div><div><span>Homens</span><b>46,8%</b></div></div>
              <h5>POPULAÇÃO IDOSA</h5>
              <div className="ri-pop-old">
                <span className="material-symbols-rounded" aria-hidden="true">elderly_woman</span>
                <div><strong>~60%</strong><span>são mulheres</span></div>
              </div>
            </section>
          </div>
          <small className="ri-pop-fonte">Fonte: Instituto Brasileiro de Geografia e Estatística (IBGE)</small>
        </article>
        <article className="ri-card ri-violence">
          <div className="ri-card-head"><IconeRadar nome="mulher" cor="#6d2dad" largura={14} /><h4>Violência doméstica e familiar</h4></div>
          <div className="ri-big-number"><strong>23,6 milhões</strong><span>de mulheres já sofreram violência no Brasil</span></div>
          <MulheresIlustradas /><div className="ri-violence-grid">
            <Stat valor="27%" legenda="das brasileiras · cerca de 1 em cada 4 mulheres" />
            <Stat valor="30%" legenda="média mundial (OMS)" />
          </div>
          <div className="ri-divider" />
          <h5>Rio de Janeiro</h5>
          <div className="ri-inline-stats"><Stat valor="2,5 milhões+" legenda="de mulheres" /><Stat valor="3º" legenda="estado com mais casos no país" /></div>
          <div className="ri-witness-illustration"><IconeRadar nome="olho" cor="#13335a" classe="ri-witness-art" /><span>Testemunhas nas situações de violência</span></div><div className="ri-witness">
            <div><strong>7 em cada 10</strong><span>casos tiveram testemunhas</span></div>
            <div><strong>71%</strong><span>das agressões com testemunhas foram presenciadas por crianças</span></div>
          </div>
        </article>
        <article className="ri-card ri-femicide">
          <div className="ri-card-head"><IconeRadar nome="relogio" cor="#eceded" largura={18} /><h4>Feminicídio</h4></div>
          <div className="ri-femicide-hero"><strong>1.470</strong><span>vítimas no Brasil</span></div>
          <RelogiosIlustrados /><div className="ri-femicide-frequency">
            <div><strong>4</strong><span>mulheres assassinadas por dia, em média</span></div>
            <div><strong>6h</strong><span>uma mulher assassinada a cada seis horas</span></div>
          </div>
          <h5><IconeRadar nome="seta" cor="#eceded" largura={18} /> Evolução em 10 anos</h5>
          <div className="ri-trend" role="img" aria-label="535 casos em 2015 e 1.470 casos em 2025">
            <div><span>2015</span><div className="ri-trend-track"><i style={{width:"36.4%"}} /></div><strong>535</strong></div>
            <div><span>2025</span><div className="ri-trend-track"><i style={{width:"100%"}} /></div><strong>1.470</strong></div>
          </div>
          <div className="ri-divider" />
          <h5>Rio de Janeiro · 2025</h5>
          <div className="ri-inline-stats"><Stat valor="104" legenda="casos" /><Stat valor="3º" legenda="estado com mais vítimas" /></div>
          <div className="ri-rate">Taxa por 100 mil habitantes <b>RJ: 1,35</b><b>Brasil: 1,67</b></div>
        </article>
      <article className="ri-income">
        <div className="ri-income-title"><IconeRadar nome="bolsa" cor="#6d2dad" classe="ri-money-art" /><div><span>DESIGUALDADE ECONÔMICA</span><h4>Disparidade de renda</h4></div></div>
        <div className="ri-income-grid">
          <div className="ri-income-br">
            <h5>Brasil · Rendimento médio mensal por gênero</h5>
            <div className="ri-income-figures"><PessoasIlustradas compacta /></div><div className="ri-salary"><div><span>Homens</span><strong>R$ 3.735</strong><i style={{width:"100%"}} /></div><div><span>Mulheres</span><strong>R$ 2.973</strong><i style={{width:"79.6%"}} /></div></div>
            <div className="ri-income-facts">
              <div><strong>R$ 762</strong><span>a menos por mês</span></div>
              <div><strong>54%</strong><span>de um salário mínimo</span></div>
              <div><strong>Quase R$ 10 mil</strong><span>a menos por ano no orçamento feminino</span></div>
            </div>
          </div>
          <div className="ri-income-rio">
            <h5>Município do Rio de Janeiro</h5>
            <div className="ri-income-rio-value">R$ 1.458 <span>a menos por mês para as mulheres</span></div>
            <p>Diferença equivalente a <strong>1 salário mínimo por mês</strong>.</p>
            <p>A cada dois meses trabalhados, o homem recebe <strong>1 salário mínimo a mais</strong> do que a mulher.</p>
          </div>
        </div>
      </article>
      </div>
      <p className="ri-footnote">Síntese com os valores fornecidos para o infográfico. Consulte as fontes e notas metodológicas dos indicadores para contextualização.</p>
    </div>
  );
}

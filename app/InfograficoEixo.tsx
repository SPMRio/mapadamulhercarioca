import { infograficos, aparencias, type Aparencia } from "./infograficos";
import estilos from "./InfograficoEixo.module.css";

function Icone({ nome }: { nome: string }) {
  return <span className={estilos.icone} aria-hidden="true">{nome}</span>;
}

const aparenciaPadrao: Aparencia = { tom: "claro", icones: ["analytics"], grafico: "barra" };

export default function InfograficoEixo({ eixo }: { eixo: string }) {
  const blocos = infograficos[eixo];
  if (!blocos) return null;

  return (
    <div className={estilos.painel} data-eixo={eixo}>
      <h3 className={estilos.faixa}>Infográfico <span aria-hidden="true">|</span> {eixo}</h3>
      <div className={estilos.composicao}>
        {blocos.map(({ titulo, dados, nota, fonte }, indice) => {
          const { tom, icones, grafico, largura } = aparencias[eixo]?.[indice] ?? aparenciaPadrao;

          return (
            <article className={estilos.bloco} data-tom={tom} data-largura={largura} key={titulo}>
              <h4><Icone nome={icones[0]} />{titulo}</h4>
              <ul className={estilos.grade}>
                {dados.map(({ valor, legenda, percentual }, posicao) => (
                  <li className={estilos.dado} key={legenda}>
                    <div className={estilos.marca} aria-hidden="true">
                      {percentual !== undefined && grafico === "anel" && (
                        <svg viewBox="0 0 40 40" className={estilos.anel}>
                          <circle cx="20" cy="20" r="17" pathLength="100" />
                          <circle cx="20" cy="20" r="17" pathLength="100" strokeDasharray={`${percentual} 100`} />
                        </svg>
                      )}
                      <Icone nome={icones[(posicao + 1) % icones.length]} />
                    </div>
                    <div className={estilos.leitura}>
                      <strong>{valor}</strong>
                      <span>{legenda}</span>
                      {percentual !== undefined && grafico === "barra" && (
                        <div className={estilos.trilho} aria-hidden="true">
                          <div style={{ width: `${percentual}%` }} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {nota && <p className={estilos.nota}>{nota}</p>}
              {fonte && <p className={estilos.fonte}>Fonte: {fonte}</p>}
            </article>
          );
        })}
      </div>
    </div>
  );
}


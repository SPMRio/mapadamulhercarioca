import { infograficos } from "./infograficos";
import estilos from "./InfograficoEixo.module.css";

export default function InfograficoEixo({ eixo }: { eixo: string }) {
  return (
    <div className={estilos.painel}>
      {infograficos[eixo]?.map(({ titulo, dados, nota, fonte }) => (
        <article className={estilos.bloco} key={titulo}>
          <h4>{titulo}</h4>
          <ul className={estilos.grade}>
            {dados.map(({ valor, legenda, percentual }) => (
              <li className={estilos.dado} key={legenda}>
                <strong>{valor}</strong>
                <span>{legenda}</span>
                {percentual !== undefined && (
                  <div className={estilos.trilho} aria-hidden="true">
                    <div style={{ width: `${percentual}%` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          {nota && <p className={estilos.nota}>{nota}</p>}
          {fonte && <p className={estilos.fonte}>Fonte: {fonte}</p>}
        </article>
      ))}
    </div>
  );
}

"use client";

import { useRef } from "react";
import styles from "./secretaria.module.css";

export default function Carta({ prefeito = false }: { prefeito?: boolean }) {
  const autoria = prefeito ? "do Prefeito" : "da Secretária";
  const tituloId = prefeito ? "carta-prefeito-titulo" : "carta-titulo";
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className={styles.letterButton} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Leia a carta {autoria}</button>
    <dialog ref={dialog} className={styles.letter} aria-labelledby={tituloId}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <article>
        <header>
          <h2 id={tituloId}>Carta {autoria}</h2>
          <button type="button" aria-label="Fechar carta" onClick={() => dialog.current?.close()}>×</button>
        </header>
        <div className={styles.letterText} tabIndex={0}>
          {prefeito ? (
            <>
              <p>Uma cidade que cuida das pessoas precisa, antes de tudo, reconhecer as desigualdades que fazem parte da vida de sua população. No Rio de Janeiro, isso significa olhar para a realidade de milhões de mulheres que enfrentam diariamente a violência, a desigualdade de oportunidades e uma distribuição injusta das responsabilidades de cuidado.</p>
              <p>O Mapa da Mulher Carioca 2026 nos permite enxergar essa realidade com profundidade. Seus dados mostram que os desafios das mulheres não estão restritos a uma única área. Eles atravessam a segurança pública, a saúde, a educação, o trabalho, a renda, a mobilidade e o direito à cidade. Enfrentá-los exige uma Prefeitura capaz de olhar para essas questões de forma conjunta e agir com responsabilidade.</p>
              <p>Não existe desenvolvimento verdadeiro quando metade da população ainda precisa superar obstáculos desproporcionais para viver com dignidade e exercer plenamente seus direitos. Tampouco podemos falar em uma cidade segura enquanto mulheres continuarem convivendo com o medo dentro de suas próprias casas, em seus relacionamentos e nos espaços públicos.</p>
              <p>Por isso, garantir os direitos das mulheres não é uma pauta isolada da administração municipal. É uma escolha sobre o Rio que queremos construir. Uma cidade em que meninas possam crescer com oportunidades, mulheres tenham independência para fazer suas próprias escolhas e nenhuma delas precise enfrentar sozinha uma situação de violência.</p>
              <p>O Mapa é parte desse compromisso. Ao reunir informações sobre a vida das cariocas e as desigualdades presentes em nossos territórios, oferece ao poder público uma ferramenta para tomar decisões melhores e reconhecer onde precisamos chegar. Transparência e planejamento são fundamentais para que as prioridades do governo se traduzam em mudanças concretas na vida das pessoas.</p>
              <p>Temos muito a avançar, e os dados não nos permitem acomodação. Nossa responsabilidade é fazer com que o desenvolvimento do Rio alcance todas as mulheres, em todas as regiões da cidade, sem deixar ninguém para trás.</p>
              <p>O Rio que queremos construir precisa ser uma cidade onde ser mulher não represente viver com mais medo, menos oportunidades ou menos direitos. Esse futuro não acontece por acaso. É resultado de escolhas, prioridades e, sobretudo, de ação política.</p>
            </>
          ) : (
            <>
              <p>O Mapa da Mulher Carioca é resultado de um compromisso permanente com a produção de conhecimento e com a construção de políticas públicas capazes de responder às diferentes realidades das mulheres da nossa cidade.</p>
              <p>Desde sua criação, em 2021, o Mapa se consolidou como uma importante ferramenta de gestão da Secretaria Especial de Políticas para Mulheres e Cuidados. Ao reunir dados e informações regionalizadas sobre a população feminina, permite compreender desigualdades, identificar vulnerabilidades e reconhecer demandas que precisam de respostas do poder público.</p>
              <p>Em março deste ano, lançamos a edição de 2025. Agora, apresentamos uma nova publicação, reafirmando a importância de manter esse diagnóstico atualizado e de acompanhar as mudanças que atravessam a vida das mulheres cariocas. Afinal, conhecer a realidade é fundamental para definir prioridades, direcionar investimentos e construir ações mais próximas das necessidades de cada território.</p>
              <p>Os dados não são apenas números. Eles revelam histórias, evidenciam desigualdades e ajudam a compreender questões que, muitas vezes, permanecem invisíveis. São informações que contribuem para o planejamento e o aprimoramento de políticas nas áreas de enfrentamento à violência, educação, saúde, trabalho, renda e cuidado.</p>
              <p>Na SPM-Rio, esse conhecimento se conecta ao trabalho realizado diariamente pela Rede de Proteção, pelas Casas da Mulher Carioca e pelos programas de qualificação profissional, empregabilidade e empreendedorismo. É assim que o diagnóstico se transforma em ação e que as políticas públicas podem alcançar mulheres em diferentes momentos e condições de vida.</p>
              <p>Agradeço ao prefeito Eduardo Cavaliere pelo compromisso com as políticas públicas para as mulheres e a toda a equipe da SPM-Rio, cujo trabalho e dedicação tornam esta publicação possível.</p>
              <p>Mais do que reunir informações, o Mapa da Mulher Carioca 2026 reafirma uma escolha de gestão: enfrentar as desigualdades exige reconhecer onde elas estão, compreender suas causas e agir para mudar essa realidade. Não existe cidade verdadeiramente justa enquanto tantas mulheres ainda têm seus direitos negados, vivem sob a violência ou encontram barreiras para construir seus próprios caminhos.</p>
              <p>Nosso compromisso é fazer dos dados uma ferramenta de decisão, das políticas públicas uma resposta concreta e da garantia de direitos uma prioridade permanente. Porque nenhuma mulher pode ficar para trás na construção do Rio de Janeiro que queremos.</p>
              <p>Vamos avançar juntas e juntos!</p>
            </>
          )}
        </div>
      </article>
    </dialog>
  </>;
}

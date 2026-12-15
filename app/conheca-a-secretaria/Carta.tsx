"use client";

import { useRef } from "react";
import styles from "./secretaria.module.css";

export default function Carta() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className={styles.letterButton} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Leia a carta da Secretaria</button>
    <dialog ref={dialog} className={styles.letter} aria-labelledby="carta-titulo"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <article>
        <header>
          <h2 id="carta-titulo">Carta da Secretária – Mapa da Mulher Carioca</h2>
          <button type="button" aria-label="Fechar carta" onClick={() => dialog.current?.close()}>×</button>
        </header>
        <div className={styles.letterText} tabIndex={0}>
          <p>O Mapa da Mulher Carioca é resultado de um compromisso permanente com a produção de conhecimento e com a construção de políticas públicas capazes de responder às diferentes realidades das mulheres da nossa cidade.</p>
          <p>Desde sua criação, em 2021, o Mapa se consolidou como uma importante ferramenta de gestão da Secretaria Especial de Políticas para Mulheres e Cuidados. Ao reunir dados e informações regionalizadas sobre a população feminina, permite compreender desigualdades, identificar vulnerabilidades e reconhecer demandas que precisam de respostas do poder público.</p>
          <p>Em março deste ano, lançamos a edição de 2025. Agora, apresentamos uma nova publicação, reafirmando a importância de manter esse diagnóstico atualizado e de acompanhar as mudanças que atravessam a vida das mulheres cariocas. Afinal, conhecer a realidade é fundamental para definir prioridades, direcionar investimentos e construir ações mais próximas das necessidades de cada território.</p>
          <p>Os dados não são apenas números. Eles revelam histórias, evidenciam desigualdades e ajudam a compreender questões que, muitas vezes, permanecem invisíveis. São informações que contribuem para o planejamento e o aprimoramento de políticas nas áreas de enfrentamento à violência, educação, saúde, trabalho, renda e cuidado.</p>
          <p>Na SPM-Rio, esse conhecimento se conecta ao trabalho realizado diariamente pela Rede de Proteção, pelas Casas da Mulher Carioca e pelos programas de qualificação profissional, empregabilidade e empreendedorismo. É assim que o diagnóstico se transforma em ação e que as políticas públicas podem alcançar mulheres em diferentes momentos e condições de vida.</p>
          <p>Agradeço ao prefeito Eduardo Cavaliere pelo compromisso com as políticas públicas para as mulheres e a toda a equipe da SPM-Rio, cujo trabalho e dedicação tornam esta publicação possível.</p>
          <p>Mais do que reunir informações, o Mapa da Mulher Carioca 2026 reafirma uma escolha de gestão: enfrentar as desigualdades exige reconhecer onde elas estão, compreender suas causas e agir para mudar essa realidade. Não existe cidade verdadeiramente justa enquanto tantas mulheres ainda têm seus direitos negados, vivem sob a violência ou encontram barreiras para construir seus próprios caminhos.</p>
          <p>Nosso compromisso é fazer dos dados uma ferramenta de decisão, das políticas públicas uma resposta concreta e da garantia de direitos uma prioridade permanente. Porque nenhuma mulher pode ficar para trás na construção do Rio de Janeiro que queremos.</p>
          <p>Vamos avançar juntas e juntos!</p>
        </div>
      </article>
    </dialog>
  </>;
}

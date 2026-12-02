type Dado = {
  valor: string;
  legenda: string;
  percentual?: number;
};

type Bloco = {
  titulo: string;
  dados: Dado[];
  nota?: string;
  fonte?: string;
};

const dado = (valor: string, legenda: string): Dado => ({ valor, legenda });
const barra = (percentual: number, legenda: string): Dado => ({
  valor: `${percentual.toLocaleString("pt-BR")}%`,
  legenda,
  percentual,
});

export const infograficos: Record<string, Bloco[]> = {
  "Violência": [
    {
      titulo: "Ameaças e violência sexual",
      dados: [
        barra(75, "Das vítimas de ameaças são mulheres"),
        dado("635", "Vítimas de assédio sexual em 2024"),
        barra(90.84, "Das vítimas de assédio sexual são mulheres"),
        dado("3.802", "Vítimas de importunação sexual em 2024"),
        barra(90.8, "Das vítimas de importunação sexual são mulheres"),
        barra(97, "Das vítimas adolescentes de estupro são meninas"),
      ],
      fonte: "Instituto de Segurança Pública (ISP)",
    },
    {
      titulo: "Feminicídio e notificações de violência",
      dados: [
        dado("51", "Casos de feminicídio em 2024"),
        dado("117", "Tentativas de feminicídio em 2024"),
        dado("7 em cada 10", "Vítimas de feminicídio são mulheres negras"),
        dado("6 em cada 10", "Mortes por parceiros íntimos atuais ou anteriores"),
        barra(78.4, "Das notificações nos serviços de saúde são contra mulheres"),
        barra(86.2, "Das ocorrências notificadas acontecem na residência"),
      ],
      fonte: "Sistema de Informação de Agravos de Notificação (SINAN), para as notificações em saúde",
    },
    {
      titulo: "Rede de enfrentamento à violência",
      dados: [
        dado("25.385", "Atendimentos técnicos nos CEAMs e NEAMs"),
        dado("176.373", "Atendimentos nas Casas da Mulher Carioca"),
        dado("285", "Acolhimentos na Casa Viva Mulher Cora Coralina"),
        dado("151", "Mulheres acolhidas na Casa Viva"),
        dado("134", "Crianças acolhidas na Casa Viva"),
        dado("2.459", "Atendimentos anuais na Sala Lilás"),
      ],
      nota: "O Cartão Mulher Carioca apoia a autonomia econômica. O Cartão Move Mulher facilita o acesso à rede especializada. O Cartão Órfãos do Feminicídio atende crianças e adolescentes que perderam suas mães para a violência.",
      fonte: "SPM-Rio",
    },
  ],
  "Cuidados": [
    {
      titulo: "Tempo dedicado ao cuidado e aos afazeres domésticos",
      dados: [
        dado("19h49", "Por semana, em média, para as mulheres"),
        dado("12h42", "Por semana, em média, para os homens"),
        dado("18h42", "Por semana entre mulheres brancas"),
        dado("Mais de 20h", "Por semana entre mulheres negras"),
      ],
      fonte: "PNAD Contínua (IBGE)",
    },
    {
      titulo: "Maternidade, creche e registro civil",
      dados: [
        barra(64.8, "Das mulheres do município são mães"),
        dado("123.879", "Matrículas em creches"),
        dado("130.343", "Matrículas na pré-escola"),
        barra(4.94, "Dos registros de nascimento sem nome do pai em 2020"),
        barra(7.35, "Dos registros de nascimento sem nome do pai em 2025"),
      ],
      fonte: "Prefeitura do Rio de Janeiro e Portal da Transparência do Registro Civil",
    },
    {
      titulo: "Domicílios com filhos e sem cônjuge",
      dados: [
        barra(15.9, "Mulheres com filhos"),
        barra(4.7, "Mulheres com filhos e parentes"),
        barra(2.3, "Homens com filhos"),
        barra(0.7, "Homens com filhos e parentes"),
      ],
    },
  ],
  "Segurança pública": [
    {
      titulo: "Sistema prisional e justiça penal",
      dados: [
        dado("+3,5%", "População feminina encarcerada entre 2024 e 2025"),
        dado("−4,5%", "População masculina encarcerada no mesmo período"),
        dado("4", "Unidades exclusivamente femininas"),
        dado("1 por 871", "Ginecologista por mulheres privadas de liberdade"),
        barra(20, "Das unidades femininas possuem berçário"),
        dado("1", "Unidade prisional com creche"),
      ],
    },
    {
      titulo: "Violência no ambiente escolar",
      dados: [
        dado("+146%", "Nos casos de violência autoprovocada entre 2023 e 2025"),
        barra(77.3, "Das ocorrências de violência autoprovocada envolvem meninas"),
        barra(69, "Das meninas afetadas são negras"),
        dado("+36,8%", "Nas ocorrências de violência entre estudantes de 2023 a 2025"),
      ],
    },
  ],
  "Meninas": [
    {
      titulo: "População, gravidez e mortalidade",
      dados: [
        dado("223.811", "Meninas de 0 a 6 anos"),
        dado("356.528", "Meninas e adolescentes de 10 a 19 anos"),
        barra(59, "Das adolescentes são negras"),
        dado("Mais de 5 mil", "Bebês nasceram de mães adolescentes em 2025"),
        barra(74.2, "Das gestantes adolescentes são negras"),
        dado("−24,8%", "Nos óbitos de meninas entre 2021 e 2025"),
      ],
    },
    {
      titulo: "Violência e acolhimento",
      dados: [
        barra(55, "Das notificações de violência contra crianças são contra meninas"),
        barra(89.9, "Das vítimas de violência sexual na adolescência são meninas"),
        barra(87, "Das meninas acolhidas relataram já ter sofrido violência"),
        barra(57.25, "De defasagem escolar entre as meninas acolhidas"),
        barra(23.71, "Das meninas acolhidas não são alfabetizadas"),
      ],
      fonte: "Instituto Rede Abrigo, para os dados sobre acolhimento",
    },
  ],
  "Saúde": [
    {
      titulo: "Nascimentos e saúde materna",
      dados: [
        dado("55.367", "Nascidos vivos no município"),
        barra(63.9, "Dos nascimentos são de mães negras"),
        barra(53.2, "Dos partos foram cesarianas"),
        barra(46.7, "Dos partos foram vaginais"),
      ],
      nota: "A AP 5.1 registrou a maior razão de mortalidade materna, quase quatro vezes a da AP 4.0.",
    },
    {
      titulo: "Saúde mental e mortalidade por câncer",
      dados: [
        dado("8.332", "Notificações de tentativa de suicídio e automutilação"),
        dado("2 em cada 3", "Notificações envolvem mulheres"),
        dado("1.110", "Óbitos por câncer de mama em 2025"),
        dado("227", "Óbitos por câncer de útero em 2025"),
      ],
    },
    {
      titulo: "Infecções sexualmente transmissíveis",
      dados: [
        barra(77, "Homens entre as notificações de sífilis adquirida"),
        barra(23, "Mulheres entre as notificações de sífilis adquirida"),
      ],
    },
  ],
  "Educação": [
    {
      titulo: "Educação básica e liderança escolar",
      dados: [
        barra(49.09, "Meninas na educação básica"),
        barra(50.91, "Meninos na educação básica"),
        barra(83.5, "Mulheres entre profissionais da Secretaria Municipal de Educação"),
        barra(79, "Das gestões da rede privada de ensino municipal são ocupadas por mulheres"),
      ],
    },
    {
      titulo: "Ensino superior",
      dados: [
        barra(57.2, "Mulheres entre as matrículas na graduação"),
        barra(42.8, "Homens entre as matrículas na graduação"),
        barra(47, "Mulheres brancas entre as concluintes"),
        barra(37.9, "Mulheres negras entre as concluintes"),
        barra(14.1, "Concluintes com raça ou cor sem informação"),
      ],
    },
  ],
  "Emprego e renda": [
    {
      titulo: "Remuneração e jornada",
      dados: [
        dado("R$ 4.836", "Remuneração média das mulheres"),
        dado("R$ 6.403", "Remuneração média dos homens"),
        dado("25% a menos", "Diferença aproximada na remuneração feminina"),
        dado("38 h", "Jornada semanal no emprego formal para mulheres"),
        dado("42 h", "Jornada semanal no emprego formal para homens"),
      ],
    },
    {
      titulo: "Vínculo formal, desocupação e informalidade",
      dados: [
        dado("Quase 1 milhão", "De mulheres com vínculo formal no município"),
        barra(8.9, "Taxa de desocupação das mulheres"),
        barra(5.3, "Taxa de desocupação dos homens"),
        barra(10.6, "Taxa de desocupação das mulheres negras"),
        barra(7.4, "Taxa de desocupação das mulheres brancas"),
        barra(34, "Das mulheres ocupadas estão na informalidade"),
      ],
    },
  ],
  "Cultura": [
    {
      titulo: "Participação feminina nos editais da RioFilme",
      dados: [
        barra(79.4, "Participação feminina nas propostas contempladas em 2023"),
        barra(88.3, "Participação feminina nas propostas contempladas em 2024"),
        dado("+8,9 p.p.", "De crescimento entre 2023 e 2024"),
      ],
      fonte: "RioFilme",
    },
    {
      titulo: "Homenagens a mulheres na cultura carioca",
      dados: [
        dado("29", "Equipamentos culturais com nomes de mulheres"),
        dado("17", "Museus com nomes de mulheres"),
        dado("16", "Sambas-enredo que homenagearam mulheres entre 2022 e 2025"),
        dado("11", "Homenagens na Série Ouro"),
        dado("5", "Homenagens no Grupo Especial"),
        dado("+175%", "Nos atendimentos na Sapucaí em 2025, ante o ano anterior"),
      ],
      fonte: "Secretaria Municipal de Cultura, Riotur, LIESA e G1",
    },
  ],
  "Assistência social": [
    {
      titulo: "CadÚnico e transferência de renda",
      dados: [
        dado("2,1 milhões", "De pessoas cadastradas no CadÚnico"),
        barra(75, "Das famílias cadastradas são chefiadas por mulheres"),
        barra(82.5, "Das famílias do Bolsa Família são chefiadas por mulheres"),
        dado("28.380", "Mulheres atendidas pelo Cartão Primeira Infância Carioca"),
        barra(96.2, "Das pessoas beneficiárias do cartão são mulheres"),
      ],
    },
    {
      titulo: "Vulnerabilidade e proteção",
      dados: [
        barra(85, "Das mulheres em situação de pobreza recebem transferência de renda"),
        barra(31.5, "Taxa de desocupação feminina no recorte de vulnerabilidade"),
        dado("88", "Meninas atendidas pelo Família Acolhedora em 2025"),
        dado("201", "Jovens mulheres em medidas socioeducativas em 2025"),
      ],
    },
  ],
  "Mulheres": [
    {
      titulo: "Mulheres negras, quilombolas e com deficiência",
      dados: [
        barra(99, "Das mulheres quilombolas vivem fora de territórios reconhecidos"),
        barra(83, "Das baianas do acarajé são mulheres negras"),
        barra(74.7, "Das notificações de violência contra pessoas com deficiência são contra mulheres"),
        barra(68, "Das mulheres com deficiência vítimas de violência são negras"),
      ],
    },
    {
      titulo: "Migração, refúgio e situação de rua",
      dados: [
        dado("Quase 2 em cada 3", "Solicitações de refúgio no município em 2025 foram de mulheres"),
        dado("600", "Vagas em cursos de idiomas do Mulheres Bilíngues em 2025"),
        barra(16.9, "Da população em situação de rua são mulheres"),
        dado("Mais de 80%", "Das mulheres em situação de rua são negras"),
      ],
    },
    {
      titulo: "Violência contra mulheres LBT e perfil religioso",
      dados: [
        dado("40", "Notificações de violência contra travestis em 2025"),
        dado("125", "Notificações de violência contra mulheres transexuais em 2025"),
        barra(43.6, "Das mulheres cariocas são católicas"),
        barra(26.8, "Das mulheres cariocas são evangélicas"),
        barra(3.85, "Das mulheres cariocas são da umbanda ou do candomblé"),
      ],
    },
  ],
  "CODIM": [
    {
      titulo: "Conselho Municipal dos Direitos da Mulher",
      dados: [
        dado("421", "Participantes inscritas com dados informados na IV Conferência Municipal"),
        barra(60.1, "Das participantes são mulheres negras"),
        dado("32", "Representantes da sociedade civil escolhidas para a conferência estadual"),
        dado("24", "Representantes do governo escolhidas para a conferência estadual"),
      ],
      nota: "A conferência levou ao debate estadual a autonomia econômica, a representatividade política, o enfrentamento à violência de gênero e a inclusão de mulheres com deficiência, entre outras pautas.",
    },
  ],
};

export type Aparencia = {
  tom: "roxo" | "lilas" | "amarelo" | "azul" | "claro";
  icones: [string, ...string[]];
  grafico: "anel" | "barra";
  largura?: "inteira";
};

export const aparencias: Record<string, Aparencia[]> = {
  "Violência": [
    { tom: "lilas", icones: ["shield_person", "campaign", "record_voice_over", "gavel", "report", "woman", "groups"], grafico: "anel", largura: "inteira" },
    { tom: "roxo", icones: ["female", "person_off", "warning", "diversity_3", "group", "medical_services", "home"], grafico: "anel", largura: "inteira" },
    { tom: "azul", icones: ["hub", "support_agent", "apartment", "house", "woman", "child_care", "health_and_safety"], grafico: "barra", largura: "inteira" },
  ],
  "Cuidados": [
    { tom: "claro", icones: ["schedule", "woman", "man", "person", "groups"], grafico: "barra" },
    { tom: "lilas", icones: ["family_restroom", "pregnant_woman", "child_care", "school", "description", "assignment"], grafico: "anel" },
    { tom: "roxo", icones: ["home", "woman", "diversity_3", "man", "family_restroom"], grafico: "barra", largura: "inteira" },
  ],
  "Segurança pública": [
    { tom: "roxo", icones: ["gavel", "woman", "man", "apartment", "medical_services", "crib", "child_care"], grafico: "barra" },
    { tom: "azul", icones: ["school", "show_chart", "girl", "groups", "warning"], grafico: "anel" },
  ],
  "Meninas": [
    { tom: "lilas", icones: ["girl", "child_care", "girl", "groups", "pregnant_woman", "diversity_3", "trending_down"], grafico: "barra" },
    { tom: "claro", icones: ["volunteer_activism", "report", "shield_person", "home", "school", "menu_book"], grafico: "anel" },
  ],
  "Saúde": [
    { tom: "claro", icones: ["pregnant_woman", "child_care", "woman", "medical_services", "health_and_safety"], grafico: "anel", largura: "inteira" },
    { tom: "roxo", icones: ["health_and_safety", "psychology", "woman", "health_metrics", "medical_services"], grafico: "barra" },
    { tom: "lilas", icones: ["monitor_heart", "man", "woman"], grafico: "anel" },
  ],
  "Educação": [
    { tom: "claro", icones: ["school", "girl", "boy", "co_present", "groups"], grafico: "barra" },
    { tom: "lilas", icones: ["workspace_premium", "woman", "man", "school", "diversity_3", "help"], grafico: "anel" },
  ],
  "Emprego e renda": [
    { tom: "roxo", icones: ["payments", "woman", "man", "currency_exchange", "schedule", "work"], grafico: "barra" },
    { tom: "lilas", icones: ["work", "badge", "woman", "man", "groups", "person", "storefront"], grafico: "anel" },
  ],
  "Cultura": [
    { tom: "amarelo", icones: ["movie", "theaters", "movie", "trending_up"], grafico: "barra" },
    { tom: "claro", icones: ["theater_comedy", "account_balance", "museum", "music_note", "celebration", "music_note", "support_agent"], grafico: "anel" },
  ],
  "Assistência social": [
    { tom: "amarelo", icones: ["payments", "assignment", "family_restroom", "home", "credit_card", "woman"], grafico: "anel" },
    { tom: "roxo", icones: ["volunteer_activism", "payments", "work_off", "child_care", "diversity_3"], grafico: "barra" },
  ],
  "Mulheres": [
    { tom: "roxo", icones: ["woman", "location_on", "restaurant", "accessible", "groups"], grafico: "barra" },
    { tom: "azul", icones: ["public", "flight", "translate", "location_city", "groups"], grafico: "anel" },
    { tom: "amarelo", icones: ["diversity_3", "shield_person", "transgender", "church", "groups", "local_florist"], grafico: "barra", largura: "inteira" },
  ],
  "CODIM": [
    { tom: "lilas", icones: ["groups", "co_present", "diversity_3", "campaign", "account_balance"], grafico: "anel", largura: "inteira" },
  ],
};

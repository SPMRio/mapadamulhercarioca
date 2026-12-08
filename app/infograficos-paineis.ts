// Limites dos blocos nas artes, em uma referência comum de 250 × 355.
type Painel = [esquerda: number, topo: number, direita: number, base: number];

const paineisPorPagina: Record<string, Painel[]> = {
  "RADAR DE DADOS": [
    [9, 28, 124, 139], [126, 28, 241, 128],
    [9, 141, 124, 290], [126, 130, 241, 290], [9, 291, 241, 346],
  ],
  "VIOLÊNCIA 1": [
    [8, 27, 243, 112], [8, 112, 125, 190], [125, 112, 243, 190], [8, 190, 250, 355],
  ],
  "VIOLÊNCIA 2": [
    [7, 27, 244, 141], [7, 141, 99, 347], [99, 141, 244, 347],
  ],
  "VIOLÊNCIA 3": [
    [8, 27, 244, 139], [8, 139, 244, 224], [4, 224, 244, 293], [8, 293, 244, 355],
  ],
  "CUIDADOS": [
    [8, 29, 120, 115], [8, 115, 120, 183], [120, 29, 245, 146],
    [8, 183, 120, 269], [8, 269, 120, 350], [120, 146, 245, 350],
  ],
  "MENINAS": [
    [8, 29, 245, 135], [8, 135, 245, 221], [8, 221, 245, 347],
  ],
  "SAÚDE": [
    [7, 27, 124, 95], [124, 27, 244, 95], [7, 95, 128, 174], [128, 95, 244, 174],
    [7, 174, 244, 245], [7, 245, 244, 307], [7, 307, 244, 350],
  ],
  "CODIM": [
    [9, 23, 243, 40], [9, 40, 120, 99], [120, 40, 243, 98],
    [9, 99, 120, 242], [120, 98, 243, 252], [9, 242, 120, 352], [120, 252, 243, 352],
  ],
  "EDUCAÇÃO": [
    [7, 23, 243, 132], [7, 132, 94, 224], [94, 132, 243, 224],
    [7, 224, 243, 276], [7, 276, 243, 352],
  ],
  "CULTURA": [
    [8, 28, 243, 135], [8, 135, 126, 270], [126, 135, 243, 270],
    [8, 270, 110, 348], [110, 270, 243, 348],
  ],
  "EMPREGO E RENDA": [
    [7, 24, 243, 43], [7, 43, 128, 104], [128, 43, 243, 124],
    [7, 104, 128, 244], [128, 124, 243, 244], [7, 244, 128, 351], [128, 244, 243, 351],
  ],
  "ASSISTÊNCIA SOCIAL": [
    [9, 27, 143, 155], [143, 27, 243, 95], [143, 95, 243, 155],
    [9, 155, 243, 194], [9, 194, 132, 348], [132, 194, 243, 348],
  ],
  "MULHERES": [
    [8, 27, 113, 122], [113, 27, 245, 122], [8, 122, 155, 211],
    [8, 211, 155, 300], [155, 122, 245, 300], [8, 300, 245, 347],
  ],
  "SEGURANÇA PÚBLICA": [
    [7, 19, 243, 40], [7, 40, 132, 185], [132, 40, 243, 206],
    [7, 185, 132, 290], [132, 206, 243, 290], [7, 290, 243, 350],
  ],
};

// Violência: limites nas coordenadas originais de 559 × 794, sem margens de impressão.
const paineisViolencia: Record<string, Painel[]> = {
  "VIOLÊNCIA 1": [
    [19, 66, 540, 252], [19, 252, 282, 421], [282, 252, 540, 421],
    [19, 421, 540, 776.5],
  ],
  "VIOLÊNCIA 2": [
    [19, 66, 540, 316.5], [19, 316.5, 223, 764.5], [223, 316.5, 540, 764.5],
  ],
  "VIOLÊNCIA 3": [
    [19, 66, 540, 314.5], [19, 314.5, 540, 492],
    [19, 492, 540, 659.3], [19, 659.3, 540, 791.5],
  ],
};

export function paineisDaPagina(titulo: string, largura: number, altura: number) {
  const violencia = paineisViolencia[titulo];
  if (violencia) return violencia.map(([esquerda, topo, direita, base]) => ({
    x: esquerda * largura / 559,
    y: topo * altura / 794,
    w: (direita - esquerda) * largura / 559,
    h: (base - topo) * altura / 794,
    largo: direita - esquerda >= 400,
  }));
  return (paineisPorPagina[titulo] ?? []).map(([esquerda, topo, direita, base]) => ({
    x: esquerda * largura / 250,
    y: topo * altura / 355,
    w: (direita - esquerda) * largura / 250,
    h: (base - topo) * altura / 355,
    largo: direita - esquerda >= 180,
  }));
}

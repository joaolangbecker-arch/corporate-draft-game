import { Card } from '../types/card.types';

// Helper to generate IDs
const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).substring(2, 9)}`;

export const CARDS_DB: Card[] = [
  // --- NÍVEL I (32 Cartas) ---
  // Maravilhas Nível 1 (5 Cartas)
  { id: uid('L1_W1'), name: 'Projeto de Maravilha 1', level: 1, color: 'Wonder', cost: { coins: 0, resources: { Infrastructure: 2 } }, points: 3, effectId: 'wonder_l1_1' },
  { id: uid('L1_W2'), name: 'Projeto de Maravilha 2', level: 1, color: 'Wonder', cost: { coins: 0, resources: { Organization: 2 } }, points: 3, effectId: 'wonder_l1_2' },
  { id: uid('L1_W3'), name: 'Projeto de Maravilha 3', level: 1, color: 'Wonder', cost: { coins: 0, resources: { Product: 2 } }, points: 3, effectId: 'wonder_l1_3' },
  { id: uid('L1_W4'), name: 'Projeto de Maravilha 4', level: 1, color: 'Wonder', cost: { coins: 0, resources: { Infrastructure: 2 } }, points: 3, effectId: 'wonder_l1_4' },
  { id: uid('L1_W5'), name: 'Projeto de Maravilha 5', level: 1, color: 'Wonder', cost: { coins: 0, resources: { Organization: 2 } }, points: 3, effectId: 'wonder_l1_5' },

  // Marrons Nível 1 (10 Cartas)
  { id: uid('L1_B1'), name: 'Organização I', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Organization: 1 } },
  { id: uid('L1_B2'), name: 'Organização II', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Organization: 1 } },
  { id: uid('L1_B3'), name: 'Produto I', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Product: 1 } },
  { id: uid('L1_B4'), name: 'Produto II', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Product: 1 } },
  { id: uid('L1_B5'), name: 'Infraestrutura I', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Infrastructure: 1 } },
  { id: uid('L1_B6'), name: 'Infraestrutura II', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Infrastructure: 1 } },
  { id: uid('L1_B7'), name: 'Logística I', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Logistics: 1 } },
  { id: uid('L1_B8'), name: 'Logística II', level: 1, color: 'Brown', cost: { coins: 0, resources: {} }, providesResource: { Logistics: 1 } },
  { id: uid('L1_B9'), name: 'Centro de Distribuição', level: 1, color: 'Brown', cost: { coins: 1, resources: {} }, providesResourceChoice: ['Logistics', 'Infrastructure'] },
  { id: uid('L1_B10'), name: 'Depósito', level: 1, color: 'Brown', cost: { coins: 1, resources: {} }, providesResourceChoice: ['Product', 'Infrastructure'] },

  // Cinzas Nível 1 (3 Cartas)
  { id: uid('L1_G1'), name: 'Pessoas', level: 1, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { People: 1 } },
  { id: uid('L1_G2'), name: 'Qualidade', level: 1, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { Quality: 1 } },
  { id: uid('L1_G3'), name: 'Crédito', level: 1, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { Credit: 1 } },

  // Amarelas Nível 1 (5 Cartas)
  { id: uid('L1_Y1'), name: 'Vendas I', level: 1, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'gain_5_coins' },
  { id: uid('L1_Y2'), name: 'Vendas II', level: 1, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'gain_5_coins' },
  { id: uid('L1_Y3'), name: 'Isenção de Impostos', level: 1, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'trade_both_gray_discount' },
  { id: uid('L1_Y4'), name: 'Terceirização ←', level: 1, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'trade_left_discount' },
  { id: uid('L1_Y5'), name: 'Terceirização →', level: 1, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'trade_right_discount' },

  // Verdes Nível 1 (3 Cartas)
  { id: uid('L1_V1'), name: 'Computadores', level: 1, color: 'Green', cost: { coins: 0, resources: { Credit: 1 } }, symbols: ['Technology'] },
  { id: uid('L1_V2'), name: 'Assessoria Contábil', level: 1, color: 'Green', cost: { coins: 0, resources: { Quality: 1 } }, symbols: ['Consulting'] },
  { id: uid('L1_V3'), name: 'Treinamento Interno', level: 1, color: 'Green', cost: { coins: 0, resources: { Organization: 1, Quality: 1 } }, symbols: ['Knowledge'] },

  // Pretas Nível 1 (3 Cartas de Conflito Imediato)
  { id: uid('L1_BL1'), name: 'Carta de Conflito I', level: 1, color: 'Black', cost: { coins: 1, resources: {} } },
  { id: uid('L1_BL2'), name: 'Carta de Conflito II', level: 1, color: 'Black', cost: { coins: 1, resources: {} } },
  { id: uid('L1_BL3'), name: 'Carta de Conflito III', level: 1, color: 'Black', cost: { coins: 1, resources: {} } },

  // Vermelhas Nível 1 (3 Cartas - Passivas de Competitividade - Mantidas)
  { id: uid('L1_R1'), name: 'Presença Digital', level: 1, color: 'Red', cost: { coins: 0, resources: { Logistics: 1 } }, militaryPower: 1 },
  { id: uid('L1_R2'), name: 'Marketing', level: 1, color: 'Red', cost: { coins: 0, resources: { Logistics: 1 } }, militaryPower: 1 },
  { id: uid('L1_R3'), name: 'Facilidades de Pagamento', level: 1, color: 'Red', cost: { coins: 0, resources: { Infrastructure: 1 } }, militaryPower: 1 },


  // --- NÍVEL II (35 Cartas) ---
  // Maravilhas Nível 2 (5 Cartas)
  { id: uid('L2_W1'), name: 'Projeto de Maravilha 6', level: 2, color: 'Wonder', cost: { coins: 0, resources: { Organization: 2 } }, effectId: 'wonder_l2_6' },
  { id: uid('L2_W2'), name: 'Projeto de Maravilha 7', level: 2, color: 'Wonder', cost: { coins: 0, resources: { Logistics: 2, Credit: 1 } }, effectId: 'wonder_l2_7' },
  { id: uid('L2_W3'), name: 'Projeto de Maravilha 8', level: 2, color: 'Wonder', cost: { coins: 0, resources: { Infrastructure: 3 } }, militaryPower: 2, effectId: 'wonder_l2_8' },
  { id: uid('L2_W4'), name: 'Projeto de Maravilha 9', level: 2, color: 'Wonder', cost: { coins: 0, resources: { Infrastructure: 2, Credit: 1 } }, points: 5, effectId: 'wonder_l2_9' },
  { id: uid('L2_W5'), name: 'Projeto de Maravilha 10', level: 2, color: 'Wonder', cost: { coins: 0, resources: { Logistics: 2 } }, providesResourceChoice: ['Organization', 'Product', 'Logistics', 'Infrastructure'] },

  // Marrons Nível 2 (6 Cartas)
  { id: uid('L2_B1'), name: 'Sistema de Transporte I', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Logistics: 2 } },
  { id: uid('L2_B2'), name: 'Sistema de Transporte II', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Logistics: 2 } },
  { id: uid('L2_B3'), name: 'Máquinas e Equipamentos I', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Infrastructure: 2 } },
  { id: uid('L2_B4'), name: 'Máquinas e Equipamentos II', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Infrastructure: 2 } },
  { id: uid('L2_B5'), name: 'Estratégia de Negócio', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Organization: 2 } },
  { id: uid('L2_B6'), name: 'Estoque', level: 2, color: 'Brown', cost: { coins: 1, resources: {} }, providesResource: { Product: 2 } },

  // Cinzas Nível 2 (5 Cartas)
  { id: uid('L2_G1'), name: 'Pessoas I', level: 2, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { People: 1 } },
  { id: uid('L2_G2'), name: 'Pessoas II', level: 2, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { People: 1 } },
  { id: uid('L2_G3'), name: 'Qualidade I', level: 2, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { Quality: 1 } },
  { id: uid('L2_G4'), name: 'Qualidade II', level: 2, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { Quality: 1 } },
  { id: uid('L2_G5'), name: 'Crédito', level: 2, color: 'Gray', cost: { coins: 0, resources: {} }, providesResource: { Credit: 1 } },

  // Amarelas Nível 2 (5 Cartas)
  { id: uid('L2_Y1'), name: 'Comércio Internacional I', level: 2, color: 'Yellow', cost: { coins: 0, resources: { Organization: 2, Product: 1, Logistics: 1, Infrastructure: 1 } }, providesResourceChoice: ['Organization', 'Product', 'Logistics', 'Infrastructure'] },
  { id: uid('L2_Y2'), name: 'Comércio Internacional II', level: 2, color: 'Yellow', cost: { coins: 0, resources: { Organization: 2, Product: 1, Logistics: 1, Infrastructure: 1 } }, providesResourceChoice: ['Organization', 'Product', 'Logistics', 'Infrastructure'] },
  { id: uid('L2_Y3'), name: 'Posicionamento de Mercado', level: 2, color: 'Yellow', cost: { coins: 0, resources: { Infrastructure: 2, People: 1, Quality: 1, Credit: 1 } }, providesResourceChoice: ['People', 'Quality', 'Credit'] },
  { id: uid('L2_Y4'), name: 'Venda Parcelada', level: 2, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'gain_coins_per_brown_all' },
  { id: uid('L2_Y5'), name: 'Desconto a Vista', level: 2, color: 'Yellow', cost: { coins: 0, resources: {} }, effectId: 'gain_coins_per_gray_all' },

  // Azuis Nível 2 (4 Cartas)
  { id: uid('L2_A1'), name: 'Proj. Responsabilidade Social', level: 2, color: 'Blue', cost: { coins: 0, resources: { Organization: 1, Infrastructure: 1, People: 1 } }, points: 4 },
  { id: uid('L2_A2'), name: 'Doações', level: 2, color: 'Blue', cost: { coins: 0, resources: { Product: 3 } }, points: 5 },
  { id: uid('L2_A3'), name: 'Educação Ambiental', level: 2, color: 'Blue', cost: { coins: 0, resources: { Infrastructure: 2, Credit: 1 } }, points: 4 },
  { id: uid('L2_A4'), name: 'Campanhas de Saúde', level: 2, color: 'Blue', cost: { coins: 0, resources: { Logistics: 2, Organization: 1 } }, points: 4 },

  // Verdes Nível 2 (3 Cartas)
  { id: uid('L2_V1'), name: 'Desenvolvimento', level: 2, color: 'Green', cost: { coins: 0, resources: { Infrastructure: 2, Quality: 1 } }, symbols: ['Technology'] },
  { id: uid('L2_V2'), name: 'Treinamento', level: 2, color: 'Green', cost: { coins: 0, resources: { People: 1 } }, symbols: ['Knowledge'] },
  { id: uid('L2_V3'), name: 'Consultoria Estratégica', level: 2, color: 'Green', cost: { coins: 0, resources: { Logistics: 2, People: 1 } }, symbols: ['Consulting'] },

  // Pretas Nível 2 (3 Cartas de Conflito)
  { id: uid('L2_BL1'), name: 'Carta de Conflito Nível 2 I', level: 2, color: 'Black', cost: { coins: 2, resources: {} } },
  { id: uid('L2_BL2'), name: 'Carta de Conflito Nível 2 II', level: 2, color: 'Black', cost: { coins: 2, resources: {} } },
  { id: uid('L2_BL3'), name: 'Carta de Conflito Nível 2 III', level: 2, color: 'Black', cost: { coins: 2, resources: {} } },

  // Vermelhas Nível 2 (4 Cartas - Passivas Mantidas)
  { id: uid('L2_R1'), name: 'Uso Estratégico da Tecnologia I', level: 2, color: 'Red', cost: { coins: 0, resources: { Infrastructure: 1, Organization: 1 } }, militaryPower: 2 },
  { id: uid('L2_R2'), name: 'Uso Estratégico da Tecnologia II', level: 2, color: 'Red', cost: { coins: 0, resources: { Infrastructure: 1, Logistics: 1 } }, militaryPower: 2 },
  { id: uid('L2_R3'), name: 'Foco em Nicho de Mercado', level: 2, color: 'Red', cost: { coins: 0, resources: { Product: 2, Quality: 1 } }, militaryPower: 2 },
  { id: uid('L2_R4'), name: 'Gestão Eficiente de Custos', level: 2, color: 'Red', cost: { coins: 0, resources: { Organization: 2, Credit: 1 } }, militaryPower: 2 },


  // --- NÍVEL III (28 Cartas) ---
  // Maravilhas Nível 3 (5 Cartas)
  { id: uid('L3_W1'), name: 'Projeto de Maravilha 11', level: 3, color: 'Wonder', cost: { coins: 0, resources: { Credit: 1, Quality: 1 } }, points: 7, effectId: 'wonder_l3_11' },
  { id: uid('L3_W2'), name: 'Projeto de Maravilha 12', level: 3, color: 'Wonder', cost: { coins: 0, resources: { Logistics: 2, People: 1 } }, points: 7, effectId: 'wonder_l3_12' },
  { id: uid('L3_W3'), name: 'Projeto de Maravilha 13', level: 3, color: 'Wonder', cost: { coins: 0, resources: { Organization: 4 } }, points: 7, effectId: 'wonder_l3_13' },
  { id: uid('L3_W4'), name: 'Projeto de Maravilha 14', level: 3, color: 'Wonder', cost: { coins: 0, resources: { Product: 4 } }, points: 7, effectId: 'wonder_l3_14' },
  { id: uid('L3_W5'), name: 'Projeto de Maravilha 15', level: 3, color: 'Wonder', cost: { coins: 0, resources: { Logistics: 4 } }, points: 7, effectId: 'wonder_l3_15' },

  // Amarelas Nível 3 (5 Cartas)
  { id: uid('L3_Y1'), name: 'Quantia de Vendas I', level: 3, color: 'Yellow', cost: { coins: 0, resources: { Organization: 1, Logistics: 1, Credit: 1 } }, effectId: 'points_and_coins_per_brown' },
  { id: uid('L3_Y2'), name: 'Quantia de Vendas II', level: 3, color: 'Yellow', cost: { coins: 0, resources: { Organization: 1, Logistics: 1, Credit: 1 } }, effectId: 'points_and_coins_per_brown' },
  { id: uid('L3_Y3'), name: 'Resultado Financeiro', level: 3, color: 'Yellow', cost: { coins: 0, resources: { Product: 1, People: 1 } }, effectId: 'points_and_coins_per_yellow' },
  { id: uid('L3_Y4'), name: 'Parceria Fornecedores', level: 3, color: 'Yellow', cost: { coins: 0, resources: { Product: 1, Logistics: 1 } }, effectId: 'points_and_coins_per_red' },
  { id: uid('L3_Y5'), name: 'Site de Vendas', level: 3, color: 'Yellow', cost: { coins: 0, resources: { Product: 2, Logistics: 1 } }, effectId: 'points_and_coins_per_wonder' },

  // Azuis Nível 3 (4 Cartas)
  { id: uid('L3_A1'), name: 'Energias Renováveis', level: 3, color: 'Blue', cost: { coins: 0, resources: { Infrastructure: 2, Organization: 1 } }, points: 5 },
  { id: uid('L3_A2'), name: 'Benefício Fiscal', level: 3, color: 'Blue', cost: { coins: 0, resources: { Organization: 2, Product: 1, Logistics: 1 } }, points: 6 },
  { id: uid('L3_A3'), name: 'Economia Local', level: 3, color: 'Blue', cost: { coins: 0, resources: { Infrastructure: 2, Logistics: 1, People: 1, Quality: 1, Credit: 1 } }, points: 7 },
  { id: uid('L3_A4'), name: 'Diversidade', level: 3, color: 'Blue', cost: { coins: 0, resources: { Organization: 1, Infrastructure: 1, Product: 1, Logistics: 1, People: 1, Quality: 1, Credit: 1 } }, points: 8 },

  // Verdes Nível 3 (2 Cartas)
  { id: uid('L3_V1'), name: 'IA Própria / BIG Data', level: 3, color: 'Green', cost: { coins: 0, resources: { Infrastructure: 2, Quality: 1, Credit: 1 } }, symbols: ['Technology'] },
  { id: uid('L3_V2'), name: 'Assessoria Financeira', level: 3, color: 'Green', cost: { coins: 0, resources: { Product: 2, Credit: 1 } }, symbols: ['Consulting'] },

  // Pretas Nível 3 (4 Cartas de Conflito)
  { id: uid('L3_BL1'), name: 'Carta de Conflito Nível 3 I', level: 3, color: 'Black', cost: { coins: 3, resources: {} } },
  { id: uid('L3_BL2'), name: 'Carta de Conflito Nível 3 II', level: 3, color: 'Black', cost: { coins: 3, resources: {} } },
  { id: uid('L3_BL3'), name: 'Carta de Conflito Nível 3 III', level: 3, color: 'Black', cost: { coins: 3, resources: {} } },
  { id: uid('L3_BL4'), name: 'Carta de Conflito Nível 3 IV', level: 3, color: 'Black', cost: { coins: 3, resources: {} } },

  // Roxas (Guildas) Nível 3 (5 Cartas)
  { id: uid('L3_P1'), name: 'Redes de Cooperação', level: 3, color: 'Purple', cost: { coins: 0, resources: { Logistics: 2, Organization: 1, Product: 1, Infrastructure: 1 } }, effectId: 'guild_brown_cards' },
  { id: uid('L3_P2'), name: 'Comprometimento Func.', level: 3, color: 'Purple', cost: { coins: 0, resources: { Product: 2, Logistics: 2 } }, effectId: 'guild_gray_cards' },
  { id: uid('L3_P3'), name: 'Impacto Positivo', level: 3, color: 'Purple', cost: { coins: 0, resources: { Organization: 3, Product: 1, Credit: 1 } }, effectId: 'guild_blue_cards' },
  { id: uid('L3_P4'), name: 'Reconhecimento', level: 3, color: 'Purple', cost: { coins: 0, resources: { Infrastructure: 2, People: 1 } }, effectId: 'guild_red_cards' },
  { id: uid('L3_P5'), name: 'Lucro / Resultado', level: 3, color: 'Purple', cost: { coins: 0, resources: { Organization: 3, People: 1, Quality: 1 } }, effectId: 'guild_self_production' },

  // Vermelhas Nível 3 (3 Cartas - Passivas Mantidas)
  { id: uid('L3_R1'), name: 'Inovação Constante I', level: 3, color: 'Red', cost: { coins: 0, resources: { Infrastructure: 2, Product: 1, Quality: 1 } }, militaryPower: 3 },
  { id: uid('L3_R2'), name: 'Inovação Constante II', level: 3, color: 'Red', cost: { coins: 0, resources: { Infrastructure: 2, Organization: 1, Credit: 1 } }, militaryPower: 3 },
  { id: uid('L3_R3'), name: 'Liderança de Preço', level: 3, color: 'Red', cost: { coins: 0, resources: { Logistics: 2, Product: 1, People: 1 } }, militaryPower: 3 },
];

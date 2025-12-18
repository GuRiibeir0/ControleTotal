
import { GoogleGenAI } from "@google/genai";
import { Transaction, TransactionType } from "../types";

// Removed global API_KEY definition to exclusively use process.env.API_KEY within the function scope

/**
 * Analyzes financial history using Gemini and provides behavioral insights.
 */
export const getFinancialInsights = async (transactions: Transaction[], currentMonth: string): Promise<string> => {
  // Always initialize with the pre-configured process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  // Prepara um contexto rico com o comportamento do usuário
  const history = transactions
    .slice(0, 100)
    .map(t => {
      const day = new Date(t.date).toLocaleDateString('pt-BR', { weekday: 'long' });
      return `${t.date} (${day}): ${t.description} | ${t.category} | ${t.type === TransactionType.INCOME ? '+' : '-'}${t.amount}`;
    })
    .join('\n');

  const prompt = `
    Atue como um Analista Financeiro Pessoal de elite e especialista em economia comportamental. 
    Analise o histórico de transações abaixo referente ao mês de ${currentMonth}:
    
    HISTÓRICO:
    ${history}

    Sua tarefa é fornecer uma análise preditiva e sugestões de economia personalizadas seguindo rigorosamente este formato Markdown:

    ### 🧠 Análise Comportamental
    Identifique padrões ocultos (ex: você gasta 40% mais nos finais de semana, ou tem muitas micro-compras em certas categorias).

    ### 📉 Sugestões de Economia Personalizadas
    Dê 3 sugestões específicas e acionáveis baseadas nos gastos REAIS listados acima. Não dê conselhos genéricos.

    ### 🔮 Análise Preditiva
    Com base no ritmo atual, como estarão as finanças daqui a 3 e 6 meses? Cite riscos potenciais.

    ### 💡 Dica de Ouro
    Uma frase motivacional curta baseada no perfil do usuário.

    Seja direto, profissional e use um tom encorajador mas realista.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Access .text property directly as it returns the extracted string output
    return response.text || "Não foi possível gerar os insights no momento.";
  } catch (error) {
    console.error("Erro ao buscar insights do Gemini:", error);
    return "Ocorreu um erro ao analisar suas finanças com IA. Tente novamente em instantes.";
  }
};

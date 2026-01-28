import { GoogleGenAI, Type } from "@google/genai";
import { Task, Priority, Status } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `你是一个嵌入在任务管理工具 Nexus 中的专家级项目管理 AI 助手。
你的目标是帮助用户将复杂的项目分解为可执行的任务，或总结项目进度。
请始终保持简洁、专业和实用。所有输出必须使用中文。`;

export const generateTasksFromGoal = async (goal: string): Promise<Partial<Task>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `请为以下项目目标生成 3-5 个具体任务："${goal}"。
      请以结构化的 JSON 数组格式返回。内容必须是中文。`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priority: { type: Type.STRING, enum: ["low", "medium", "high"] },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "description", "priority", "tags"],
          },
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    const tasks = JSON.parse(jsonText);
    
    // Enrich with default IDs and Status
    return tasks.map((t: any) => ({
      ...t,
      status: 'todo' as Status,
      id: crypto.randomUUID(),
    }));

  } catch (error) {
    console.error("Gemini Task Generation Error:", error);
    return [];
  }
};

export const summarizeProjectState = async (tasks: Task[]): Promise<string> => {
    try {
        const taskSummary = tasks.map(t => `- [${t.status}] ${t.title} (${t.priority})`).join('\n');
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `这是当前项目任务的状态：\n${taskSummary}\n\n请提供 2 句关于项目健康状况的执行摘要，并指出需要立即关注的事项。请用中文回答。`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            }
        });
        return response.text || "无法生成摘要。";
    } catch (error) {
        console.error("Gemini Summary Error:", error);
        return "暂时无法生成摘要。";
    }
}
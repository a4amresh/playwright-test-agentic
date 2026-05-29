import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { SYSTEM_PROMPT, buildHumanPrompt, FailureContext } from '../prompts/index.js';
import { RepairResponseSchema, RepairResponse } from '../schemas/repairResponseSchema.js';

export interface RepairResult {
  repairs: string[];
  repairedTestContent: string;
}

export class LLMRepairService {
  private llm: any;

  constructor() {
    this.llm = new ChatGoogleGenerativeAI({
      temperature: 0.1,
      model: "gemini-2.5-flash",
      apiKey: process.env.GOOGLE_API_KEY,
    }).withStructuredOutput(RepairResponseSchema);
  }

  async repair(context: FailureContext, existingRepairs: string[] = []): Promise<RepairResult> {
    const humanPrompt = buildHumanPrompt(context);

    const response: RepairResponse = await this.llm.invoke([
      new SystemMessage(SYSTEM_PROMPT),
      new HumanMessage(humanPrompt),
    ]);

    const parsed = RepairResponseSchema.safeParse(response);

    if (!parsed.success) {
      throw new Error(`Invalid repair response: ${parsed.error.message}`);
    }

    const newRepairs = [...existingRepairs, parsed.data.repairDescription];

    return {
      repairs: newRepairs,
      repairedTestContent: parsed.data.repairedTestContent,
    };
  }
}

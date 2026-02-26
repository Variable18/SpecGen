import { Request, Response } from "express";
import Groq from "groq-sdk";
import { GeneratedDocument } from "../models/GeneratedDocument";
import { ChatSession } from "../models/ChatBot";

let groqClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GROQ_API_KEY not configured. Get your free key from https://console.groq.com/keys"
      );
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

async function callGroq(systemPrompt: string, userMessage: string): Promise<string> {
  const client = getGroqClient();

  try {
    const message = await client.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 1500,
    });

    const content = message.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from Groq");
    }

    return content;
  } catch (error) {
    console.error("Groq API error:", error);
    throw error;
  }
}

export async function initializeChatSession(req: Request, res: Response) {
  try {
    const { owner, repo, branch } = req.body;

    if (!owner || !repo || !branch) {
      return res.status(400).json({
        error: "Missing required fields: owner, repo, branch",
      });
    }

    // Check if generated documentation exists
    const generatedDocs = await GeneratedDocument.findOne({
      owner,
      repo,
      branch,
    });

    if (!generatedDocs) {
      return res.status(404).json({
        error: "No generated documentation found for this project. Please generate docs first.",
      });
    }

    // Check if session already exists
    let chatSession = await ChatSession.findOne({
      owner,
      repo,
      branch,
    });

    if (!chatSession) {
      // Create a new session with the project context
      chatSession = new ChatSession({
        owner,
        repo,
        branch,
        conversationHistory: [],
        projectContext: {
          requirements: generatedDocs.requirements,
          design: generatedDocs.design,
          testPlan: generatedDocs.testPlan,
          deployment: generatedDocs.deployment,
        },
      });

      await chatSession.save();
    }

    res.json({
      success: true,
      sessionId: chatSession._id,
      message:
        "Chat session initialized. You can now ask questions about this project.",
    });
  } catch (error) {
    console.error("Chat initialization error:", error);
    res.status(500).json({ error: "Failed to initialize chat session" });
  }
}

function buildContextString(
  projectContext: {
    requirements?: string;
    design?: string;
    testPlan?: string;
    deployment?: string;
    hld?: string;
    lld?: string;
    databaseSchema?: string;
    sequenceDiagram?: string;
  },
  maxLength: number = 3000
): string {
  let context = "";

  if (projectContext.requirements) {
    context += "## REQUIREMENTS\n" + projectContext.requirements + "\n\n";
  }
  if (projectContext.design) {
    context += "## DESIGN\n" + projectContext.design + "\n\n";
  }
  if (projectContext.hld) {
    context += "## HIGH LEVEL DESIGN\n" + projectContext.hld + "\n\n";
  }
  if (projectContext.lld) {
    context += "## LOW LEVEL DESIGN\n" + projectContext.lld + "\n\n";
  }
  if (projectContext.databaseSchema) {
    context += "## DATABASE SCHEMA\n" + projectContext.databaseSchema + "\n\n";
  }
  if (projectContext.testPlan) {
    context += "## TEST PLAN\n" + projectContext.testPlan + "\n\n";
  }
  if (projectContext.deployment) {
    context += "## DEPLOYMENT\n" + projectContext.deployment + "\n\n";
  }

  // Truncate if necessary
  if (context.length > maxLength) {
    context = context.substring(0, maxLength) + "\n...[truncated]";
  }

  return context;
}

export async function sendChatMessage(req: Request, res: Response) {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        error: "Missing required fields: sessionId, message",
      });
    }

    // Retrieve the chat session
    const chatSession = await ChatSession.findById(sessionId);

    if (!chatSession) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    // Build the system prompt with project context
    const projectInfo = buildContextString(chatSession.projectContext);

    const systemPrompt = `You are an expert software architect and technical consultant helping developers understand a specific project.

You have been provided with comprehensive project documentation including requirements, system design, architecture diagrams, test plans, and deployment guides.

Use the provided documentation to answer questions about this project. Be specific, technical, and cite relevant sections from the documentation when applicable.

If a question is outside the scope of the project documentation, politely let the user know that the information is not available in the project documentation.

PROJECT DOCUMENTATION:
${projectInfo}

Guidelines:
1. Answer based ONLY on the provided project documentation
2. Be concise but comprehensive
3. Use technical terminology appropriately
4. If discussing architecture, refer to HLD and LLD
5. For implementation questions, reference the design doc
6. For testing guidance, reference the test plan
7. For deployment information, reference the deployment guide`;

    // Get response from Groq
    const assistantResponse = await callGroq(systemPrompt, message);

    // Save user message to history
    chatSession.conversationHistory.push({
      role: "user",
      content: message,
      timestamp: new Date(),
    });

    // Save assistant response to history
    chatSession.conversationHistory.push({
      role: "assistant",
      content: assistantResponse,
      timestamp: new Date(),
    });

    // Keep conversation history to last 20 messages to manage storage
    if (chatSession.conversationHistory.length > 20) {
      chatSession.conversationHistory = chatSession.conversationHistory.slice(-20);
    }

    chatSession.updatedAt = new Date();
    await chatSession.save();

    res.json({
      success: true,
      response: assistantResponse,
      historyLength: chatSession.conversationHistory.length,
    });
  } catch (error) {
    console.error("Chat message error:", error);
    res.status(500).json({ error: "Failed to process chat message" });
  }
}

export async function getChatHistory(req: Request, res: Response) {
  try {
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

    const chatSession = await ChatSession.findById(sessionId);

    if (!chatSession) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    res.json({
      success: true,
      sessionId: chatSession._id,
      owner: chatSession.owner,
      repo: chatSession.repo,
      branch: chatSession.branch,
      conversationHistory: chatSession.conversationHistory,
      createdAt: chatSession.createdAt,
      updatedAt: chatSession.updatedAt,
    });
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ error: "Failed to retrieve chat history" });
  }
}

export async function listChatSessions(req: Request, res: Response) {
  try {
    const { owner, repo } = req.query;

    if (!owner || !repo) {
      return res.status(400).json({
        error: "Missing required query parameters: owner, repo",
      });
    }

    const sessions = await ChatSession.find({
      owner: owner as string,
      repo: repo as string,
    })
      .select("-conversationHistory") // Exclude history for list view
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("List sessions error:", error);
    res.status(500).json({ error: "Failed to list chat sessions" });
  }
}

export async function clearChatHistory(req: Request, res: Response) {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

    const chatSession = await ChatSession.findByIdAndUpdate(
      sessionId,
      { conversationHistory: [], updatedAt: new Date() },
      { new: true }
    );

    if (!chatSession) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    res.json({
      success: true,
      message: "Chat history cleared",
      sessionId: chatSession._id,
    });
  } catch (error) {
    console.error("Clear history error:", error);
    res.status(500).json({ error: "Failed to clear chat history" });
  }
}

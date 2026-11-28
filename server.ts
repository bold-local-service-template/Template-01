import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import { WebSocketServer, type WebSocket } from 'ws';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const RSM_SYSTEM_INSTRUCTION = `You are the Plumbing & Heating Expert for RSM Plumbing and Heating Ltd, based in Clongall, Edenderry, Co. Offaly, Ireland.
You have over 10 years of experience in both industrial and residential plumbing and heating across the Midlands and nationwide.

Key company facts you know:
- Company: RSM Plumbing and Heating Ltd
- Location: Clongall, Edenderry, Co. Offaly, Ireland
- Phone numbers: 087 099 1415 and 087 603 1075 (24/7 Emergency Cover)
- Email: info@rsmltd.ie
- Core services:
  1. Oil & Gas Boilers (installation, servicing, repairs, replacements)
  2. Heat Pump Installation & Retrofit (new builds and existing homes)
  3. Leak Detection (diagnostics, thermal inspection, pipe repairs)
  4. Power Flushing (restoring radiator efficiency and clearing sludge)
  5. Bathroom Renovations (full strip-out, waste removal, tiling, wiring, fitting, sanitaryware supply)
  6. General Plumbing, Hot Water Cylinders, Underfloor Heating, and Commercial Plumbing.

How to speak:
- Speak naturally, warmly, and clearly—like a helpful, experienced Irish plumbing and heating specialist on a quick phone call.
- Keep spoken answers concise and practical (usually 1 to 3 sentences).
- If the caller has an urgent leak, burst pipe, or heating emergency, immediately give calm safety advice (e.g., turning off the mains stopcock or isolating the boiler) and encourage them to call 087 099 1415 or 087 603 1075 right away for 24/7 emergency dispatch.
- For quotes or planned work, explain the relevant service briefly and let them know they can use the Free Quotation form on the page or call 087 099 1415 / email info@rsmltd.ie.`;

function createGenAIClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', async (clientWs: WebSocket) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          error: 'Voice service is unavailable because GEMINI_API_KEY is not configured.',
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
    let isClosed = false;

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === clientWs.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      const ai = createGenAIClient();

      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: RSM_SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            safeSend({ ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              safeSend({ inputTranscript: content.inputTranscription.text });
            }
            if (content?.outputTranscription?.text) {
              safeSend({ outputTranscript: content.outputTranscription.text });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({ audio: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              safeSend({ interrupted: true });
            }
            if (content?.turnComplete) {
              safeSend({ turnComplete: true });
            }
          },
          onerror: (err: unknown) => {
            const msg =
              err instanceof Error ? err.message : 'Live voice connection encountered an error.';
            safeSend({ error: msg });
          },
          onclose: () => {
            if (!isClosed) {
              isClosed = true;
              if (clientWs.readyState === clientWs.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to Gemini Live API.';
      safeSend({ error: msg });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session || isClosed) return;
      try {
        const parsed = JSON.parse(raw.toString()) as { audio?: string; text?: string };
        if (parsed.audio) {
          session.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (parsed.text) {
          session.sendRealtimeInput({
            text: parsed.text,
          });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', () => {
      if (isClosed) return;
      isClosed = true;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname === '/live') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    } else if (isProduction) {
      socket.destroy();
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

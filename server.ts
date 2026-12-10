import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({limit: '2mb'}));

const FREE_SMART_MODEL = 'gemini-3.5-flash-lite';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY chưa được cấu hình trong Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
const MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-3-flash'];

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<typeof ai.models.generateContent>[0], 'model'>,
) {
  let lastError: unknown;
  for (const model of MODELS) {
    try {
      return await ai.models.generateContent({ ...params, model });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('404')) {
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}}

app.post('/api/ai/summarize', async (req, res) => {
  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!content) {
      res.status(400).json({error: 'Vui lòng cung cấp nội dung ghi chú để tóm tắt.'});
      return;
    }

    const ai = getAiClient();
    const response = await generateWithFallback(ai, {
      contents: `Phân tích ghi chú sau và trả về bản tóm tắt thông minh bằng tiếng Việt.\n\nTiêu đề: ${title || '(Chưa đặt)'}\nNội dung: ${content}`,
      config: {
        thinkingConfig: {thinkingLevel: ThinkingLevel.HIGH},
        systemInstruction:
          'Bạn là chuyên gia tổng hợp tri thức cá nhân. Hãy rút trích ý cốt lõi, điểm mấu chốt và bước hành động tiếp theo thật cô đọng, thực tế bằng tiếng Việt. Tổng phần tóm tắt nên dưới 800 ký tự.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Tóm tắt cốt lõi trong 1-2 câu rõ ràng.',
            },
            keyPoints: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: '2-3 ý chính quan trọng nhất (mỗi ý dưới 120 ký tự).',
            },
            actionItem: {
              type: Type.STRING,
              description: '1 việc cần làm tiếp theo hoặc lưu ý quan trọng nhất (nếu có).',
            },
            tags: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: 'Danh sách 2-3 thẻ phân loại ngắn gọn.',
            },
          },
          required: ['summary', 'keyPoints', 'tags'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const core = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
    const points = Array.isArray(parsed.keyPoints)
      ? parsed.keyPoints.slice(0, 3).map((p: unknown) => `- ${String(p).trim()}`)
      : [];
    const action = typeof parsed.actionItem === 'string' ? parsed.actionItem.trim() : '';

    const formattedSections = [
      core,
      points.length > 0 ? `\n**Điểm chính:**\n${points.join('\n')}` : '',
      action ? `\n**Gợi ý tiếp theo:** ${action}` : '',
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 950);

    res.json({
      summary: formattedSections || core,
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 3).map(String) : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi gọi Gemini AI.';
    res.status(500).json({error: message});
  }
});

app.post('/api/ai/suggest-titles', async (req, res) => {
  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const type = typeof req.body?.type === 'string' ? req.body.type.trim() : 'Ghi chú';
    if (!content) {
      res.status(400).json({error: 'Vui lòng nhập nội dung trước khi gợi ý tiêu đề.'});
      return;
    }

    const ai = getAiClient();
    await generateWithFallback(ai, {
      contents: `Dựa trên nội dung ghi chú loại "${type}" dưới đây, hãy đề xuất 3 tiêu đề tiếng Việt ngắn gọn, chuẩn xác và dễ tìm kiếm (mỗi tiêu đề dưới 70 ký tự).\n\nNội dung: ${content}`,
      config: {
        thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titles: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: '3 tiêu đề gợi ý ngắn gọn bằng tiếng Việt.',
            },
          },
          required: ['titles'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      titles: Array.isArray(parsed.titles) ? parsed.titles.slice(0, 3).map(String) : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi gợi ý tiêu đề.';
    res.status(500).json({error: message});
  }
});

app.post('/api/ai/enhance', async (req, res) => {
  try {
    const mode = typeof req.body?.mode === 'string' ? req.body.mode : 'polish';
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

    const ai = getAiClient();

    if (mode === 'url_extract') {
      if (!url) {
        res.status(400).json({error: 'Vui lòng nhập đường dẫn URL hợp lệ trước khi phân tích.'});
        return;
      }

      await generateWithFallback(ai, {
        contents: `Hãy đọc nội dung từ đường dẫn ${url} và viết một ghi chú tiếng Việt ngắn gọn, rõ ràng (dưới 460 ký tự, có thể dùng gạch đầu dòng Markdown) nêu bật nội dung chính và giá trị cốt lõi của trang này.${title ? ` Tiêu đề tham khảo: ${title}` : ''}`,
        config: {
          thinkingConfig: {thinkingLevel: ThinkingLevel.HIGH},
          tools: [{urlContext: {}}],
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        res.status(502).json({error: 'Không thể trích xuất nội dung từ đường dẫn này.'});
        return;
      }
      res.json({
        enhancedContent: text.slice(0, 490),
      });
      return;
    }

    if (!content) {
      res.status(400).json({error: 'Vui lòng nhập nội dung ghi chú trước khi tối ưu bằng AI.'});
      return;
    }

    const prompt =
      mode === 'checklist'
        ? `Hãy chuyển nội dung ghi chú sau thành danh sách việc cần làm (Markdown "- [ ] ..." hoặc gạch đầu dòng rõ ràng, thứ tự ưu tiên hợp lý) bằng tiếng Việt, độ dài tối đa 460 ký tự.\n\nTiêu đề: ${title}\nNội dung: ${content}`
        : `Hãy biên tập và cấu trúc lại ghi chú sau bằng tiếng Việt cho mạch lạc, súc tích, dễ đọc hơn (dùng **in đậm** cho ý chính và gạch đầu dòng nếu cần), giữ nguyên toàn bộ thông tin gốc và độ dài tối đa 460 ký tự.\n\nTiêu đề: ${title}\nNội dung: ${content}`;

    const response = await ai.models.generateContent({
      model: FREE_SMART_MODEL,
      contents: prompt,
      config: {
        thinkingConfig: {thinkingLevel: ThinkingLevel.HIGH},
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enhancedContent: {
              type: Type.STRING,
              description: 'Nội dung đã biên tập tối ưu bằng tiếng Việt, tối đa 460 ký tự.',
            },
          },
          required: ['enhancedContent'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      enhancedContent:
        typeof parsed.enhancedContent === 'string'
          ? parsed.enhancedContent.trim().slice(0, 490)
          : content.slice(0, 490),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi tối ưu nội dung bằng AI.';
    res.status(500).json({error: message});
  }
});

app.post('/api/ai/quiz', async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!content) {
      res.status(400).json({error: 'Ghi chú chưa có nội dung để tạo câu hỏi ôn tập.'});
      return;
    }

    const ai = getAiClient();
    await generateWithFallback(ai, {
      contents: `Từ ghi chú dưới đây, hãy tạo 4 câu hỏi trắc nghiệm ôn tập thông minh bằng tiếng Việt (ưu tiên hiểu bản chất và vận dụng, không hỏi máy móc). Mỗi câu có đúng 4 phương án, chỉ số đáp án đúng (0 đến 3) và phần giải thích ngắn gọn.\n\nTiêu đề: ${title}\nNội dung: ${content}`,
      config: {
        thinkingConfig: {thinkingLevel: ThinkingLevel.HIGH},
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: {type: Type.STRING},
                  options: {
                    type: Type.ARRAY,
                    items: {type: Type.STRING},
                  },
                  correctIndex: {type: Type.INTEGER},
                  explanation: {
                    type: Type.STRING,
                    description: 'Giải thích ngắn gọn vì sao đáp án đúng.',
                  },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi tạo câu hỏi ôn tập.';
    res.status(500).json({error: message});
  }
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const notesContext = Array.isArray(req.body?.notes) ? req.body.notes : [];
    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    const deepThinking = Boolean(req.body?.deepThinking);
    const useWebSearch = Boolean(req.body?.useWebSearch);

    if (!question) {
      res.status(400).json({error: 'Vui lòng nhập câu hỏi.'});
      return;
    }

    const formattedNotes = notesContext
      .slice(0, 60)
      .map(
        (n: {
          id: number;
          title: string;
          type: string;
          date: string;
          reminder?: string;
          reminderTime?: string;
          tags?: string[];
          aiSummary?: string;
          content: string;
        }) => {
          const rem = n.reminder
            ? `, hẹn nhắc: ${n.reminder}${n.reminderTime ? ` ${n.reminderTime}` : ''}`
            : '';
          const sum = n.aiSummary ? ` | Tóm tắt: ${String(n.aiSummary).slice(0, 180)}` : '';
          return `[ID:${n.id}] (${n.type}, ngày: ${n.date}${rem}, tags: ${(n.tags || []).join(', ')}) ${n.title}: ${String(n.content || '').slice(0, 350)}${sum}`;
        },
      )
      .join('\n');

    const recentHistory = history
      .slice(-6)
      .map(
        (m: {role?: string; text?: string}) =>
          `${m.role === 'user' ? 'Người dùng' : 'Trợ lý'}: ${String(m.text || '').slice(0, 400)}`,
      )
      .join('\n');

    const thinkingLevel = deepThinking ? ThinkingLevel.HIGH : ThinkingLevel.MEDIUM;
    const ai = getAiClient();

    if (useWebSearch) {
      await generateWithFallback(ai, {
        contents: `Bạn là trợ lý AI thông minh hỗ trợ quản lý ghi chú cá nhân và tra cứu kiến thức thực tế. Hãy trả lời bằng tiếng Việt rõ ràng, có cấu trúc Markdown (**in đậm**, danh sách gạch đầu dòng) khi cần. Nếu nhắc tới ghi chú của người dùng, hãy gắn mã [ID:số_id] ngay sau tên ghi chú để hệ thống liên kết.\n\nDanh sách ghi chú cá nhân:\n${formattedNotes || '(Chưa có ghi chú nào)'}\n\n${recentHistory ? `Ngữ cảnh hội thoại trước:\n${recentHistory}\n\n` : ''}Câu hỏi hiện tại: ${question}`,
        config: {
          thinkingConfig: {thinkingLevel},
          tools: [{googleSearch: {}}],
        },
      });

      const answerText = (response.text ?? '').trim();
      const matchedIds = Array.from(
        new Set(
          Array.from(answerText.matchAll(/\[ID:(\d+)\]/g)).map((m) => Number(m[1])),
        ),
      );
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = groundingChunks
        .map((c) => c.web)
        .filter((w): w is {uri?: string; title?: string} => Boolean(w && w.uri))
        .slice(0, 5)
        .map((w) => ({
          title: w.title || w.uri || 'Nguồn tham khảo',
          uri: w.uri || '',
        }));

      res.json({
        answer: answerText || 'Tôi chưa tìm thấy thông tin phù hợp.',
        matchedNoteIds: matchedIds,
        sources,
        followUpSuggestions: [],
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: FREE_SMART_MODEL,
      contents: `Bạn là trợ lý phân tích tri thức cá nhân thông minh. Dựa trên toàn bộ danh sách ghi chú và lịch sử hội thoại, hãy suy luận logic, đối chiếu chéo thông tin, tổng hợp lịch nhắc nhở hoặc đề xuất kế hoạch hành động cụ thể bằng tiếng Việt (sử dụng Markdown gọn đẹp).\n\nDanh sách ghi chú cá nhân:\n${formattedNotes || '(Chưa có ghi chú nào)'}\n\n${recentHistory ? `Ngữ cảnh hội thoại trước:\n${recentHistory}\n\n` : ''}Câu hỏi hiện tại: ${question}`,
      config: {
        thinkingConfig: {thinkingLevel},
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Câu trả lời sâu sắc, có cấu trúc Markdown rõ ràng bằng tiếng Việt.',
            },
            matchedNoteIds: {
              type: Type.ARRAY,
              items: {type: Type.INTEGER},
              description: 'Danh sách ID các ghi chú liên quan nhất.',
            },
            followUpSuggestions: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: '2 gợi ý câu hỏi tiếp theo ngắn gọn để đào sâu thêm.',
            },
          },
          required: ['answer', 'matchedNoteIds', 'followUpSuggestions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      answer: typeof parsed.answer === 'string' ? parsed.answer : '',
      matchedNoteIds: Array.isArray(parsed.matchedNoteIds) ? parsed.matchedNoteIds : [],
      sources: [],
      followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
        ? parsed.followUpSuggestions.slice(0, 2).map(String)
        : [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi trò chuyện với AI.';
    res.status(500).json({error: message});
  }
});

function encodeBase64Url(str: string): string {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function encodeMimeHeader(value: string): string {
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

app.post('/api/reminders/send-email', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ') || authHeader.length < 15) {
      res.status(401).json({
        error: 'Chưa có quyền Gmail. Vui lòng kết nối Gmail hoặc đăng nhập lại bằng Google.',
      });
      return;
    }

    const to = typeof req.body?.to === 'string' ? req.body.to.trim() : '';
    const noteTitle = typeof req.body?.noteTitle === 'string' ? req.body.noteTitle.trim() : '';
    const noteContent = typeof req.body?.noteContent === 'string' ? req.body.noteContent.trim() : '';
    const noteType = typeof req.body?.noteType === 'string' ? req.body.noteType.trim() : 'Ghi chú';
    const reminderDate =
      typeof req.body?.reminderDate === 'string' ? req.body.reminderDate.trim() : '';
    const reminderTime =
      typeof req.body?.reminderTime === 'string' ? req.body.reminderTime.trim() : '';
    const noteUrl = typeof req.body?.noteUrl === 'string' ? req.body.noteUrl.trim() : '';

    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      res.status(400).json({error: 'Địa chỉ email nhận thông báo không hợp lệ.'});
      return;
    }
    if (!noteTitle) {
      res.status(400).json({error: 'Thiếu tiêu đề ghi chú để gửi nhắc nhở.'});
      return;
    }

    const scheduleLabel = reminderDate
      ? `${reminderDate}${reminderTime ? ` lúc ${reminderTime}` : ''}`
      : 'Ngay bây giờ';
    const subject = `[Nhắc nhở] ${noteTitle} (${scheduleLabel})`;

    const bodyLines = [
      'Xin chào,',
      '',
      'Đây là email nhắc nhở từ ứng dụng Quản Lý Ghi Chú Cá Nhân cho ghi chú của bạn:',
      '',
      `- Tiêu đề: ${noteTitle}`,
      `- Loại tài liệu: ${noteType}`,
      `- Thời hạn nhắc nhở: ${scheduleLabel}`,
      noteUrl ? `- Đường dẫn: ${noteUrl}` : '',
      '',
      'Nội dung ghi chú:',
      noteContent || '(Không có nội dung)',
      '',
      '---',
      'Quản Lý Ghi Chú Cá Nhân',
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\r\n');

    const rawMime = [
      `To: ${to}`,
      `Subject: ${encodeMimeHeader(subject)}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(bodyLines, 'utf8').toString('base64'),
    ].join('\r\n');

    const gmailRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          raw: encodeBase64Url(rawMime),
        }),
      },
    );

    const gmailData = await gmailRes.json();
    if (!gmailRes.ok) {
      const apiMsg =
        gmailData?.error?.message ||
        'Không thể gửi email qua Gmail. Hãy kết nối lại tài khoản Google với quyền gửi email.';
      res.status(gmailRes.status).json({error: apiMsg});
      return;
    }

    res.json({
      success: true,
      messageId: gmailData.id,
      to,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi khi gửi email nhắc nhở.';
    res.status(500).json({error: message});
  }
});
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /

Sitemap: https://quan-li-ghi-chu.onrender.com/sitemap.xml`);
});

app.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://quan-li-ghi-chu.onrender.com/</loc>
    <lastmod>2026-12-10</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});
async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not Found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

/**
 * XERIV Deep-Dive Deck Enricher Service
 * مسار توليدي مستقل يحوّل شرائح السوشيال ميديا المختصرة إلى ملفات تنفيذية هندسية عميقة.
 * يدعم تلقائياً: Gemini / OpenRouter / OpenAI / Groq عبر Native Fetch بدون أي حزم خارجية.
 */

const extractJsonPayload = (rawText) => {
    if (!rawText || typeof rawText !== 'string') {
        throw new Error('استجابة فارغة من النموذج التوليدي.');
    }

    const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    try {
        return JSON.parse(cleaned);
    } catch (_) {
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
        }
        throw new Error('تعذر تحليل مخرجات JSON من النموذج التوليدي.');
    }
};

const buildPrompt = ({ title, topic, category, excerpt, slides }) => {
    const compactSlides = slides.map((s, idx) => ({
        index: idx,
        title: String(s.title || `المرحلة ${idx + 1}`).replace(/\*/g, ''),
        hookText: String(s.text || '').replace(/\*/g, '')
    }));

    return `أنت كبير مهندسي النظم (Principal Systems Architect) في شركة تقنية رائدة في وادي السيليكون.
مهمتك: تحويل شرائح عرض مختصرة (مصممة أصلاً للسوشيال ميديا) إلى دليل هندسي تنفيذي عميق وعالي القيمة لمهندسي البرمجيات والمؤسسين التقنيين على منصة XERIV.

معلومات الدليل:
- العنوان: ${title}
- الموضوع: ${topic || title}
- التصنيف: ${category || 'هندسة البرمجيات والذكاء الاصطناعي'}
- الملخص: ${excerpt || ''}

الشرائح الخام المطلوب تعميقها (${compactSlides.length} شرائح):
${JSON.stringify(compactSlides, null, 2)}

القواعد الصارمة:
1. اكتب باللغة العربية التقنية الرصينة والمباشرة (استخدم المصطلحات الهندسية الإنجليزية الدقيقة بين قوسين عند الحاجة).
2. ممنوع تماماً تكرار نفس جملة الشريحة الخام أو كتابة كلام إنشائي عام؛ أعطِ القارئ تفاصيل حقيقية تجعله يخرج بفائدة هندسية ملموسة.
3. لكل شريحة من الشرائح أعلاه، أنشئ كائناً يحتوي على الحقول التالية بدقة:
   - "index": رقم الشريحة (مطابق تماماً لـ index المدخل).
   - "deepExplanation": شرح هندسي معمق (3 إلى 4 جمل مركزة تشرح الميكانيكية التقنية ولماذا ينجح أو يفشل هذا النهج).
   - "realWorldScenario": مثال عملي أو مقارنة رقمية ملموسة (مثلاً: كيف يتم ذلك بالطريقة التقليدية مقابل البنية الحديثة).
   - "actionableSteps": مصفوفة من 3 خطوات تنفيذية محددة وواضحة يمكن تطبيقها فوراً.
   - "blueprintTitle": عنوان قصير للقالب التطبيقي (مثال: "بنية النظام / System Prompt / مثال كود").
   - "blueprintCode": مقتطف عملي جاهز للنسخ (كود برمجي مختصر، أو معادلة معمارية، أو Prompt هندسي احترافي).
   - "proPitfall": تحذير هندسي من خطأ شائع (Anti-Pattern) يدمّر النتيجة في هذه المرحلة.

أعد النتيجة بصيغة JSON فقط بدون أي نص إضافي خارج الكائن، بهذا الهيكل حصراً:
{
  "slides": [
    {
      "index": 0,
      "deepExplanation": "...",
      "realWorldScenario": "...",
      "actionableSteps": ["...", "...", "..."],
      "blueprintTitle": "...",
      "blueprintCode": "...",
      "proPitfall": "..."
    }
  ]
}`;
};

const callGemini = async (prompt, apiKey) => {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.4,
                responseMimeType: 'application/json'
            }
        })
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return extractJsonPayload(text);
};

const callOpenAICompatible = async ({ prompt, apiKey, baseUrl, model, extraHeaders = {} }) => {
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            ...extraHeaders
        },
        body: JSON.stringify({
            model,
            temperature: 0.4,
            response_format: { type: 'json_object' },
            messages: [
                {
                    role: 'system',
                    content: 'You are a Principal Silicon Valley Software Architect. Always respond with valid strict JSON only.'
                },
                { role: 'user', content: prompt }
            ]
        })
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`LLM HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    return extractJsonPayload(text);
};

const buildDeterministicFallback = (slides, deckTitle) => {
    return slides.map((s, idx) => {
        const cleanTitle = String(s.title || `المرحلة ${idx + 1}`).replace(/\*/g, '');
        const cleanHook = String(s.text || '').replace(/\*/g, '');
        return {
            deepExplanation: `في سياق "${deckTitle}"، تمثل مرحلة (${cleanTitle}) نقطة تحول معمارية: ${cleanHook}. الاعتماد على التنفيذ المعياري هنا يقلل التعقيد التشغيلي (Operational Overhead) ويمنع تكرار الأخطاء الهندسية الشائعة.`,
            realWorldScenario: `الفرق الهندسية التي تطبق منهجية (${cleanTitle}) تختصر دورة التطوير الأولية من أسابيع إلى ساعات عبر عزل المنطق الأساسي (Core Logic) عن البنية التحتية المتكررة.`,
            actionableSteps: [
                `حدّد المدخلات والمخرجات القياسية لمرحلة "${cleanTitle}" قبل كتابة أي كود.`,
                'استخدم قوالب معيارية (Modular Templates) مع التحقق الصارم من العقود البرمجية (Schema Validation).',
                'قس زمن الاستجابة ونسبة الأخطاء بعد التطبيق مباشرة لضمان الجاهزية الإنتاجية.'
            ],
            blueprintTitle: `مخطط تنفيذ: ${cleanTitle}`,
            blueprintCode: `// Phase ${String(idx + 1).padStart(2, '0')}: ${cleanTitle}\nconst executePhase = async (context) => {\n  const validated = validateContract(context);\n  return await runModularPipeline(validated);\n};`,
            proPitfall: 'تجنب بناء هذه المرحلة ككتلة متشابكة (Monolithic Coupling) يصعب اختبارها أو استبدالها مستقبلاً.',
            generatedBy: 'local-fallback'
        };
    });
};

const enrichDeckSlides = async ({ title, topic, category, excerpt, slides = [] }) => {
    if (!Array.isArray(slides) || slides.length === 0) {
        return { enrichedSlides: [], provider: 'none' };
    }

    const prompt = buildPrompt({ title, topic, category, excerpt, slides });
    let parsed = null;
    let usedProvider = 'none';

    const providers = [];

    if (process.env.GEMINI_API_KEY) {
        providers.push({
            name: 'gemini',
            run: () => callGemini(prompt, process.env.GEMINI_API_KEY)
        });
    }
    if (process.env.OPENROUTER_API_KEY) {
        providers.push({
            name: 'openrouter',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.OPENROUTER_API_KEY,
                    baseUrl: '[https://openrouter.ai/api/v1](https://openrouter.ai/api/v1)',
                    model: process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash',
                    extraHeaders: { 'HTTP-Referer': '[https://xeriv.dev](https://xeriv.dev)', 'X-Title': 'XERIV Decks' }
                })
        });
    }
    if (process.env.OPENAI_API_KEY) {
        providers.push({
            name: 'openai',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.OPENAI_API_KEY,
                    baseUrl: '[https://api.openai.com/v1](https://api.openai.com/v1)',
                    model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
                })
        });
    }
    if (process.env.GROQ_API_KEY) {
        providers.push({
            name: 'groq',
            run: () =>
                callOpenAICompatible({
                    prompt,
                    apiKey: process.env.GROQ_API_KEY,
                    baseUrl: '[https://api.groq.com/openai/v1](https://api.groq.com/openai/v1)',
                    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
                })
        });
    }

    for (const provider of providers) {
        try {
            parsed = await provider.run();
            if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
                usedProvider = provider.name;
                break;
            }
        } catch (err) {
            console.warn(`⚠️ [DeckEnricher] تعذر المزود (${provider.name}):`, err.message);
        }
    }

    if (!parsed || !Array.isArray(parsed.slides)) {
        const fallbackList = buildDeterministicFallback(slides, title);
        return {
            provider: 'local-fallback',
            enrichedSlides: slides.map((s, idx) => ({
                ...s,
                deepDive: fallbackList[idx]
            }))
        };
    }

    const enrichedSlides = slides.map((origSlide, idx) => {
        const match =
            parsed.slides.find((item) => Number(item.index) === idx) ||
            parsed.slides[idx] ||
            {};

        return {
            ...origSlide,
            deepDive: {
                deepExplanation: String(match.deepExplanation || '').trim(),
                realWorldScenario: String(match.realWorldScenario || '').trim(),
                actionableSteps: Array.isArray(match.actionableSteps)
                    ? match.actionableSteps.map((st) => String(st).trim()).filter(Boolean)
                    : [],
                blueprintTitle: String(match.blueprintTitle || 'قالب التنفيذ').trim(),
                blueprintCode: String(match.blueprintCode || '').trim(),
                proPitfall: String(match.proPitfall || '').trim(),
                generatedBy: usedProvider
            }
        };
    });

    return { enrichedSlides, provider: usedProvider };
};

module.exports = { enrichDeckSlides };
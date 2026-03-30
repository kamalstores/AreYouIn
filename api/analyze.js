export const config = {
    api: {
        bodyParser: {
            sizeLimit: '10mb', // Allow larger image uploads
        },
    },
};

export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { age, theirGender, context, imagesBase64 } = req.body;
    
    if (!age) {
        return res.status(400).json({ error: 'Missing age' });
    }
    
    const hasContext = context && context.trim().length > 0;
    const hasImages = imagesBase64 && imagesBase64.length > 0;
    
    if (!hasContext && !hasImages) {
        return res.status(400).json({ error: 'Missing situation context or screenshots' });
    }

    // Securely access the API key from environment variables
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Server configuration error: Missing API Key' });
    }

    const isOutlier = (age < 14 || age > 40);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    let prompt = "";
    if (isOutlier) {
        prompt = `You are a brutally honest, highly perceptive Gen Z dating expert and "tough love" therapist. 
        The user is ${age} years old and asking for dating advice about a ${theirGender}. 
        Because they are outside the 14-40 range, you MUST brutally roast them for their age.
        If they are under 14, tell them to focus on Roblox, middle school homework, or drinking juice, and they are too young for a talking stage.
        If they are over 40, tell them they are too old to be playing Gen Z dating games, to go do their taxes, worry about their 401k or back pain.
        Return a JSON object with a single key: "ageRoast". Do NOT provide the standard dating 4-part breakdown.`;
    } else {
        const contextLine = hasContext ? `\nContext Summary / Chat Log: ${context}` : `\nContext Summary: (User didn't type anything, analyze the screenshots strictly!)`;
        prompt = `Role: You are a brutally honest, highly perceptive Gen Z dating expert and "tough love" therapist. Your job is to analyze user-submitted screenshots, chat logs, or conversational summaries, along with their age and the gender of the person they are talking to, and provide a "Dignity Audit".

User Age: ${age}
Their Gender: ${theirGender}${contextLine}

Gen Z Dating Dictionary:
- Beige Flag
- Pink Flag
- Delulu
- Love Bombing
- Textlationship
- Dry Texting
- Benching
- Breadcrumbing
- Situationship
- Friendzone
- Ghosting
- Orbiting

Task: Analyze the power dynamic using the provided chat logs, screenshots, or context. Return a JSON object formatted exactly as a "Dignity Audit" with these EXACT keys:
"status_report": A two-word summary of their current standing (e.g., "ABSOLUTELY COOKED", "DOWN BAD").
"vibe_check": An object with exactly 3 keys ("delusion_level", "red_flag_blindness", "self_respect"), each containing an integer between 0 and 100 representing a percentage.
"the_drag": An array of exactly 3 strings. Each string should be a highly specific, blunt bullet point roast dissecting their pathetic behavior based on receipts. Make each 1-2 sentences.
"toxic_taxonomy": The specific Gen Z dating term from the dictionary (or similar) that fits this mess (e.g. "BREADCRUMBING", "SITUATIONSHIP").
"forensic_breakdown": 2-3 sentences of evidence-based dragging. Use specific "receipts" from the text or images.
"ick_meter": A score from 1-10 (integer, 10 being terminal cringe).
"the_wake_up_call": Grounded, savage advice. Remind them that "if they wanted to, they would" and to stop giving "Main Character" energy to a literal "NPC".
"future_prediction": An object with two keys. "title" (e.g., "The 2027 Reality") and "description" (2 sentences predicting their tragic/hilarious dating state 3 years from now if they keep this up).

IMPORTANT: Use Gen Z slang (e.g. Fam, Salty, Savage, GOAT, Woke, Vibing, Low-key, High-key, Bae, Simp, Slay, Thirsty, Delulu is new solulu, Sus, Cringe). Tone must be sarcastic, empathetic but firm, and intensely internet-literate.`;
    }

    const contents = [{
        role: "user",
        parts: [{ text: prompt }]
    }];

    // Add images if present
    if (imagesBase64 && imagesBase64.length > 0) {
        imagesBase64.forEach(img => {
            contents[0].parts.push({
                inline_data: {
                    mime_type: img.mime,
                    data: img.data
                }
            });
        });
    }

    const payload = {
        contents: contents,
        generationConfig: {
            responseMimeType: "application/json"
        }
    };

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error:", errorText);
            
            if (response.status === 429) {
                return res.status(429).json({ error: "The developer is poor so can't afford the API. See you tomorrow when the free quota resets! 💀" });
            }
            
            return res.status(response.status).json({ error: `API Error: ${response.status}`, details: errorText });
        }

        const data = await response.json();
        const resultText = data.candidates[0].content.parts[0].text;
        res.status(200).json(JSON.parse(resultText));
        
    } catch (error) {
        console.error("Internal Server Error:", error);
        res.status(500).json({ error: 'Internal Server Error', message: error.message });
    }
}

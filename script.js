async function callGemini(apiKey, age, context, imagesBase64) {
    const isOutlier = (age < 14 || age > 40);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    let prompt = "";
    if (isOutlier) {
        prompt = `You are a brutally honest, highly perceptive Gen Z dating expert and "tough love" therapist. 
        The user is ${age} years old and asking for dating advice. 
        Because they are outside the 14-40 range, you MUST brutally roast them for their age.
        If they are under 14, tell them to focus on Roblox, middle school homework, or drinking juice, and they are too young for a talking stage.
        If they are over 40, tell them they are too old to be playing Gen Z dating games, to go do their taxes, worry about their 401k or back pain.
        Return a JSON object with a single key: "ageRoast". Do NOT provide the standard dating 4-part breakdown.`;
    } else {
        prompt = `Role: You are a brutally honest, highly perceptive Gen Z dating expert and "tough love" therapist. Your job is to analyze user-submitted chat logs, conversational summaries, and user age to determine exactly what kind of modern relationship dynamic they are experiencing.

User Age: ${age}
Context Summary / Chat Log: ${context}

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

Task: Analyze the power dynamic from the context (and screenshots if provided). Return a JSON object with EXACTLY these four keys:
"roast": A witty, slightly brutal, but funny roast about how they are acting or what they are tolerating.
"term": State one exact Gen Z relationship term from the dictionary above (e.g., "BREADCRUMBED", "SITUATIONSHIP").
"breakdown": Explain why you chose this term using evidence. Keep it to 2-3 sentences.
"advice": Give age-appropriate, grounded tough love advice. Focus on self-respect.

IMPORTANT: Use Gen Z slang (e.g. Fam, Salty, Savage, GOAT, Woke, Vibing, Low-key, High-key, Bae, Simp, Slay, Thirsty, Delulu is new solulu, Sus, Cringe). Tone must be Sarcastic, empathetic but firm, internet-literate.`;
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

    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    return JSON.parse(resultText);
}

// File to Base64 helper
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = reader.result.split(',')[1];
            resolve({
                mime: file.type,
                data: base64String
            });
        };
        reader.onerror = error => reject(error);
    });
}

document.getElementById('datingForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const apiKey = document.getElementById('apiKey').value;
    const age = parseInt(document.getElementById('userAge').value, 10);
    const context = document.getElementById('contextSummary').value;
    const fileInput = document.getElementById('screenshotUpload');
    
    const errorBox = document.getElementById('errorBox');
    errorBox.classList.add('error-hidden');
    errorBox.textContent = '';
    
    if (!apiKey || !age || !context) return;
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Hide results
    const resultsSection = document.getElementById('resultsSection');
    const cards = document.querySelectorAll('.fade-in');
    cards.forEach(card => card.classList.remove('visible'));
    resultsSection.classList.add('hidden');
    
    try {
        let imagesBase64 = [];
        if (fileInput.files.length > 0) {
            for (let i = 0; i < fileInput.files.length; i++) {
                const b64 = await fileToBase64(fileInput.files[i]);
                imagesBase64.push(b64);
            }
        }
        
        const resultJSON = await callGemini(apiKey, age, context, imagesBase64);
        displayResults(age, resultJSON);
        
    } catch (error) {
        // Show error
        errorBox.textContent = `Error: Please check your API key. ${error.message}`;
        errorBox.classList.remove('error-hidden');
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
});

function displayResults(age, resultData) {
    const isOutlier = (age < 14 || age > 40);
    const resultsSection = document.getElementById('resultsSection');
    const standardResults = document.getElementById('standardResults');
    const ageRoastResult = document.getElementById('ageRoastResult');
    
    resultsSection.classList.remove('hidden');
    
    if (isOutlier) {
        standardResults.classList.add('hidden');
        ageRoastResult.classList.remove('hidden');
        document.getElementById('ageRoastText').textContent = resultData.ageRoast || "The AI refused to roast you. Maybe you're too boring.";
    } else {
        standardResults.classList.remove('hidden');
        ageRoastResult.classList.add('hidden');
        
        document.getElementById('roastText').textContent = resultData.roast || "";
        document.getElementById('diagnosisTerm').textContent = resultData.term || "UNKNOWN";
        document.getElementById('breakdownText').textContent = resultData.breakdown || "";
        document.getElementById('adviceText').textContent = resultData.advice || "";
    }
    
    // Animate
    setTimeout(() => {
        const cards = document.querySelectorAll('.fade-in:not(.hidden .fade-in)');
        cards.forEach(card => card.classList.add('visible'));
        
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
}

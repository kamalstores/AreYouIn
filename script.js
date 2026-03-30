async function callGemini(age, theirGender, context, imagesBase64) {
    const payload = {
        age: age,
        theirGender: theirGender,
        context: context,
        imagesBase64: imagesBase64
    };

    const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API Error: ${response.status}`);
    }

    return await response.json();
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
    
    const age = parseInt(document.getElementById('userAge').value, 10);
    const theirGender = document.getElementById('theirGender').value;
    const context = document.getElementById('contextSummary').value;
    const fileInput = document.getElementById('screenshotUpload');
    
    const errorBox = document.getElementById('errorBox');
    errorBox.classList.add('error-hidden');
    errorBox.textContent = '';
    
    if (!age) return;

    if (!context.trim() && fileInput.files.length === 0) {
        errorBox.textContent = "BFFR 🛑 You literally gave me ZERO context and ZERO screenshots. What am I supposed to analyze? The voices in your head? Type the tea or upload the receipts, stop wasting my processing power 💀";
        errorBox.classList.remove('error-hidden');
        return;
    }
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Initialize rotating brutal loading text
    const loaderText = document.querySelector('.btn-loader');
    const loadingRoasts = [
        "Analyzing your terrible choices...",
        "Paging a therapist...",
        "Wait, you actually sent that?",
        "Diagnosing your delusion... ",
        "Bro is absolutely cooked... ",
        "Even the AI feels bad for you...",
        "Replaying that mistake in HD...",
        "Confidence level: completely unjustified...",
        "Audacity detected...",
        "You really thought that was it, huh...",
        "Secondhand embarrassment loading...",
        "This ain’t it, chief...",
        "Regret incoming in 3...2...1...",
        "Plot twist: it gets worse...",
        "Bold of you to assume that worked...",
        "Cringe levels rising rapidly...",
        "Self-awareness not found...",
        "Who let you cook...",
        "That was a choice... a bad one...",
        "Reality check bouncing back...",
        "We need to talk about that...",
        "This is why we can’t have nice things...",
        "Yikes detected at maximum levels...",
        "Even autocorrect gave up...",
        "Confidence exceeded skill...",
        "That’s going in the regret folder...",
        "I’m embarrassed for you...",
        "Decision-making left the chat...",
        "This ain’t your moment...",
        "We’re all witnessing this, by the way...",
        "Explain yourself immediately...",
        "Not you doing that seriously...",
        "That backfired beautifully...",
        "You pressed send with confidence too...",
        "We lost him...",
        "This could’ve stayed in drafts...",
        "Respectfully... what was that...",
        "Your brain lagged there...",
        "This is a cry for help...",
        "You really woke up and chose this...",
        "Damage has been done...",
        "We’re past saving this...",
        "I just know you rehearsed that...",
        "This is your villain origin story...",
        "You thought you ate... you didn’t...",
        "Pack it up, it’s over...",
        "This ain’t making the highlight reel...",
        "You had time to delete this...",
        "Accountability has left the building...",
        "That’s a certified L...",
        "Please reconsider everything...",
        "The silence after this is loud...",
        "You did that with your full chest...",
        "I need you to reflect...",
        "Not a single thought behind that...",
        "We’re gonna pretend we didn’t see this...",
        "Calculating your lack of self-respect...",
        "Prepping the reality check... ☕", 
        "Reality check bouncing back...",
        "We need to talk about that...",
        "This is why we can’t have nice things...",
        "Yikes detected at maximum levels...",
        "Even autocorrect gave up...",
        "Confidence exceeded skill...",
        "That’s going in the regret folder...",
        "I’m embarrassed for you...",
        "Decision-making left the chat...",
        "This ain’t your moment...",
        "We’re all witnessing this, by the way...",
        "Explain yourself immediately...",
        "Not you doing that seriously...",
        "That backfired beautifully...",
        "You pressed send with confidence too...",
        "We lost him...",
        "This could’ve stayed in drafts...",
        "Respectfully... what was that...",
        "Your brain lagged there...",
        "This is a cry for help...",
        "You really woke up and chose this...",
        "Damage has been done...",
        "We’re past saving this...",
        "I just know you rehearsed that...",
        "This is your villain origin story...",
        "You thought you ate... you didn’t...",
        "Pack it up, it’s over...",
        "This ain’t making the highlight reel...",
        "You had time to delete this...",
        "Accountability has left the building...",
        "That’s a certified L...",
        "Please reconsider everything...",
        "The silence after this is loud...",
        "You did that with your full chest...",
        "I need you to reflect...",
        "Not a single thought behind that...",
        "We’re gonna pretend we didn’t see this...",
        "Calculating your lack of self-respect...",
        "Prepping the reality check... ☕", 
        "Reality check bouncing back...",
        "We need to talk about that...",
        "This is why we can’t have nice things...",
        "Yikes detected at maximum levels...",
        "Even autocorrect gave up...",
        "Confidence exceeded skill...",
        "That’s going in the regret folder...",
        "I’m embarrassed for you...",
        "Decision-making left the chat...",
        "This ain’t your moment...",
        "We’re all witnessing this, by the way...",
        "Explain yourself immediately...",
        "Not you doing that seriously...",
        "That backfired beautifully...",
        "You pressed send with confidence too...",
        "We lost him...",
        "This could’ve stayed in drafts...",
        "Respectfully... what was that...",
        "Your brain lagged there...",
        "This is a cry for help...",
        "You really woke up and chose this...",
        "Damage has been done...",
        "We’re past saving this...",
        "I just know you rehearsed that...",
        "This is your villain origin story...",
        "You thought you ate... you didn’t...",
        "Pack it up, it’s over...",
        "This ain’t making the highlight reel...",
        "You had time to delete this...",
        "Accountability has left the building...",
        "That’s a certified L...",
        "Prepping the reality check... ☕"
        
    ];
    
    let roastIndex = 0;
    loaderText.textContent = loadingRoasts[0]; // Set immediate
    
    const roastInterval = setInterval(() => {
        roastIndex = (roastIndex + 1) % loadingRoasts.length;
        loaderText.textContent = loadingRoasts[roastIndex];
    }, 1800);
    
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
        
        const resultJSON = await callGemini(age, theirGender, context, imagesBase64);
        displayResults(age, resultJSON);
        
    } catch (error) {
        // Show error
        errorBox.textContent = `Error: ${error.message}`;
        errorBox.classList.remove('error-hidden');
    } finally {
        clearInterval(roastInterval);
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        loaderText.textContent = "Judging your life choices... ☕"; // Reset text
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
        document.getElementById('statusReportText').textContent = resultData.status_report || "UNKNOWN STATUS";
        document.getElementById('toxicTaxonomyTerm').textContent = resultData.toxic_taxonomy || "UNKNOWN";
        document.getElementById('ickMeterScore').textContent = resultData.ick_meter !== undefined ? resultData.ick_meter : "?";
        
        // Vibe Check
        const vc = resultData.vibe_check || {};
        const delusion = vc.delusion_level || 0;
        const blindness = vc.red_flag_blindness || 0;
        const respect = vc.self_respect || 0;
        
        document.getElementById('delusionVal').textContent = `${delusion}%`;
        document.getElementById('blindnessVal').textContent = `${blindness}%`;
        document.getElementById('respectVal').textContent = `${respect}%`;
        
        // Reset bars first
        document.getElementById('delusionBar').style.width = '0%';
        document.getElementById('blindnessBar').style.width = '0%';
        document.getElementById('respectBar').style.width = '0%';
        
        setTimeout(() => {
            document.getElementById('delusionBar').style.width = `${delusion}%`;
            document.getElementById('blindnessBar').style.width = `${blindness}%`;
            document.getElementById('respectBar').style.width = `${respect}%`;
        }, 500);

        // Bullet Roasts
        const dragList = document.getElementById('dragList');
        if (dragList) {
            dragList.innerHTML = '';
            if (Array.isArray(resultData.the_drag)) {
                resultData.the_drag.forEach(drag => {
                    const li = document.createElement('li');
                    li.textContent = drag;
                    dragList.appendChild(li);
                });
            } else if (typeof resultData.the_drag === 'string') {
                const li = document.createElement('li');
                li.textContent = resultData.the_drag;
                dragList.appendChild(li);
            }
        }
        
        document.getElementById('forensicBreakdownText').textContent = resultData.forensic_breakdown || "";
        document.getElementById('wakeUpCallText').textContent = resultData.the_wake_up_call || "";
        
        // Future Prediction
        const pred = resultData.future_prediction || {};
        const predTitle = document.getElementById('predictionTitle');
        const predDesc = document.getElementById('predictionDesc');
        if (predTitle && predDesc) {
            predTitle.textContent = pred.title || "The Unknown";
            predDesc.textContent = pred.description || "The future is blank.";
        }
    }
    
    // Animate
    setTimeout(() => {
        const cards = document.querySelectorAll('.fade-in:not(.hidden .fade-in)');
        cards.forEach(card => card.classList.add('visible'));
        
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
}

// Action Bar Event Listeners
document.getElementById('regenerateBtn').addEventListener('click', () => {
    document.getElementById('datingForm').dispatchEvent(new Event('submit'));
});

document.getElementById('newAuditBtn').addEventListener('click', () => {
    document.getElementById('datingForm').reset();
    document.getElementById('resultsSection').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

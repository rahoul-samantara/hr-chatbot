/**
 * ============================================
 * HR CHATBOT ENGINE
 * ============================================
 * Conversational AI with HR domain knowledge,
 * context tracking, and empathetic responses.
 * Includes suggestion engine for negative sentiment.
 */

const HRChatbot = (() => {
    // ── Conversation context ──
    let conversationHistory = [];
    let userSentimentHistory = [];
    let currentTopic = null;
    let userName = null;
    let negativeSentimentCount = 0;

    // ── HR Knowledge Base ──
    const HR_TOPICS = {
        leave: {
            keywords: ['leave', 'vacation', 'holiday', 'pto', 'time off', 'sick', 'maternity', 'paternity', 'annual', 'casual', 'absence', 'day off'],
            responses: [
                "Here's what I can share about our leave policies:\n\n📋 **Types of Leave Available:**\n• **Casual Leave:** 12 days per year\n• **Sick Leave:** 12 days per year (medical certificate required for 3+ consecutive days)\n• **Earned/Annual Leave:** 15 days per year (can carry forward up to 30 days)\n• **Maternity Leave:** 26 weeks (as per Maternity Benefit Act)\n• **Paternity Leave:** 15 days\n\nYou can apply for leave through the HRMS portal. Would you like help with the application process?",
                "Regarding leaves — we offer a comprehensive leave structure. You're entitled to casual, sick, earned, and special leaves. For specific queries about your leave balance or to plan an extended absence, I'd recommend checking the HRMS self-service portal or reaching out to your HR Business Partner.\n\nIs there a specific type of leave you'd like to know more about?",
            ],
        },
        benefits: {
            keywords: ['benefits', 'insurance', 'health', 'medical', 'dental', 'coverage', 'perk', 'allowance', 'reimbursement', 'wellness', 'gym', 'fitness'],
            responses: [
                "Great question! Here's an overview of your benefits package:\n\n💼 **Employee Benefits:**\n• **Health Insurance:** Comprehensive coverage for you + family (₹5L sum insured)\n• **Life Insurance:** 2x annual CTC coverage\n• **Wellness Allowance:** ₹12,000/year for gym, yoga, or mental health services\n• **Meal Allowance:** ₹2,500/month\n• **Learning Budget:** ₹25,000/year for courses and certifications\n• **Flexible Work:** Hybrid model with 2 WFH days per week\n\nWant details on any specific benefit?",
                "Your benefits package is designed to support your overall wellbeing — physical, mental, and professional. We cover health insurance, life insurance, wellness programs, learning allowances, and more.\n\nI can provide detailed information on any specific benefit you're interested in. What would you like to explore?",
            ],
        },
        salary: {
            keywords: ['salary', 'pay', 'compensation', 'increment', 'hike', 'appraisal', 'ctc', 'stipend', 'payroll', 'payslip', 'tax'],
            responses: [
                "I understand compensation is important. Here's what I can share:\n\n💰 **Compensation Information:**\n• **Pay Cycle:** Monthly (last working day)\n• **Appraisal Cycle:** Annual (April)\n• **Payslips:** Available on HRMS portal\n• **Tax Declaration:** Deadline typically in January\n• **Reimbursement Claims:** Submit within 30 days\n\nFor specific salary queries or discrepancies, please connect with the Payroll team through the HRMS ticketing system to ensure confidentiality.\n\nIs there something specific about your compensation you'd like to discuss?",
            ],
        },
        stress: {
            keywords: ['stressed', 'stress', 'overwhelmed', 'exhausted', 'burnout', 'burned out', 'tired', 'overworked', 'pressure', 'workload', 'too much', 'drowning'],
            responses: [
                "I hear you, and I want you to know that what you're feeling is completely valid. Workplace stress is something many employees experience, and there's no shame in acknowledging it. 💙\n\nHere are some immediate steps you can take:\n\n1. **Talk to your manager** about prioritizing tasks and redistributing workload\n2. **Use your wellness benefits** — you have ₹12,000/year for mental health support\n3. **Contact the EAP** (Employee Assistance Program) for free, confidential counseling\n4. **Consider flexible hours** — discuss adjusted schedules with your manager\n\nRemember, your wellbeing comes first. Would you like me to provide more specific resources?",
            ],
        },
        harassment: {
            keywords: ['harassed', 'harassment', 'bullied', 'bullying', 'hostile', 'toxic', 'abusive', 'misconduct', 'inappropriate', 'uncomfortable', 'unsafe', 'threatening'],
            responses: [
                "I'm really sorry you're experiencing this. Your safety and dignity at work are paramount, and this is taken extremely seriously. 🛡️\n\n**Immediate Steps:**\n1. **Document everything** — dates, times, witnesses, and details of incidents\n2. **Report to the POSH Committee** (Prevention of Sexual Harassment) — all complaints are handled confidentially\n3. **Contact HR directly** at hr-confidential@company.com\n4. **Use the anonymous helpline:** 1800-XXX-XXXX (available 24/7)\n\n**Your Rights:**\n• You are protected against retaliation\n• Investigation will be conducted within 90 days\n• You can request immediate interim measures\n\nYour courage in speaking up matters. Would you like guidance on filing a formal complaint?",
            ],
        },
        conflict: {
            keywords: ['conflict', 'argue', 'argument', 'fight', 'disagreement', 'tension', 'clash', 'relationship', 'colleague', 'manager', 'boss', 'coworker'],
            responses: [
                "Workplace conflicts can be really challenging, and it's good that you're seeking guidance on this. 🤝\n\n**Steps to Resolve Workplace Conflicts:**\n1. **Direct conversation** — Address the issue privately and calmly with the other person\n2. **Focus on behavior, not personality** — Describe specific actions and their impact\n3. **Seek mediation** — HR can facilitate a neutral conversation\n4. **Escalate formally if needed** — Submit a formal request through the grievance process\n\n**Tips for the Conversation:**\n• Use \"I\" statements (\"I feel...\" instead of \"You always...\")\n• Listen actively to the other perspective\n• Focus on solutions, not blame\n\nWould you like to discuss your specific situation in more detail?",
            ],
        },
        career: {
            keywords: ['career', 'growth', 'promotion', 'development', 'learning', 'skill', 'training', 'mentor', 'role', 'opportunity', 'path', 'future', 'goal'],
            responses: [
                "It's wonderful that you're thinking about your career growth! Here's how we support your professional development: 🚀\n\n**Career Development Resources:**\n• **Learning Budget:** ₹25,000/year for courses, certifications, and conferences\n• **Internal Job Postings:** Priority access to new roles\n• **Mentorship Program:** Pair with senior leaders for guidance\n• **Quarterly Career Conversations:** Structured discussions with your manager\n• **Skill Development:** Access to LinkedIn Learning, Coursera, and internal training\n\n**Action Steps:**\n1. Discuss your career aspirations in your next 1:1 with your manager\n2. Create an Individual Development Plan (IDP)\n3. Apply for the mentorship program (next cohort starts quarterly)\n\nWhat area of growth are you most interested in exploring?",
            ],
        },
        policy: {
            keywords: ['policy', 'policies', 'rule', 'rules', 'guideline', 'code of conduct', 'handbook', 'dress code', 'remote', 'wfh', 'work from home', 'hybrid', 'attendance'],
            responses: [
                "Here's a quick overview of our key workplace policies:\n\n📖 **Key Policies:**\n• **Work Hours:** 9:00 AM – 6:00 PM (flexible start between 8-10 AM)\n• **Hybrid Work:** 3 days office, 2 days WFH (team-dependent)\n• **Dress Code:** Business casual (Smart casual on Fridays)\n• **Attendance:** Log in/out through the HRMS portal\n• **Code of Conduct:** Available on the company intranet\n\nAll detailed policies are accessible on the **Employee Handbook** section of the intranet. Would you like information about any specific policy?",
            ],
        },
        report: {
            keywords: ['report', 'complaint', 'grievance', 'escalate', 'raise', 'file', 'formal', 'whistleblower'],
            responses: [
                "I understand you'd like to report something. We have multiple channels to ensure your voice is heard safely:\n\n📝 **Reporting Channels:**\n• **HR Helpdesk:** hr-support@company.com\n• **Confidential Line:** hr-confidential@company.com\n• **Anonymous Whistleblower Portal:** Available on the intranet\n• **POSH Committee:** For harassment-related complaints\n• **Ethics Hotline:** 1800-XXX-XXXX (24/7, anonymous)\n\n**Process:**\n1. Submit your concern through any channel above\n2. Acknowledgment within 24 hours\n3. Investigation initiated within 7 days\n4. Resolution within 30-90 days depending on complexity\n\nAll reports are handled with strict confidentiality. You are protected against any form of retaliation.\n\nWould you like help understanding which channel is best for your situation?",
            ],
        },
    };

    // ── Empathetic Acknowledgment Templates ──
    const EMPATHY_RESPONSES = {
        negative: [
            "I appreciate you sharing this with me. It takes courage to open up about these feelings.",
            "I'm sorry to hear you're going through this. Your feelings are completely valid.",
            "Thank you for trusting me with this. I want you to know I'm here to help.",
            "I understand this must be difficult. Let's work through this together.",
            "It sounds like you're having a tough time. I want to make sure you get the support you need.",
        ],
        positive: [
            "That's wonderful to hear! 😊",
            "I'm so glad to hear that! It's great when things are going well.",
            "That's really encouraging! Thank you for sharing the positive vibes.",
            "Fantastic! It's great to hear you're doing well.",
        ],
        neutral: [
            "Sure, I'd be happy to help with that.",
            "Of course! Let me provide you with the information you need.",
            "Good question! Here's what I can tell you.",
            "Absolutely, let me look into that for you.",
        ],
    };

    // ── Supportive Suggestions for Negative Sentiment ──
    const SUPPORT_SUGGESTIONS = {
        stress: {
            title: '💆 Stress Management Resources',
            text: 'Based on our conversation, it seems you might be experiencing workplace stress. Here are some resources that could help:',
            links: [
                { label: '📞 EAP Counseling', desc: 'Free, confidential professional counseling' },
                { label: '🧘 Wellness Programs', desc: 'Yoga, meditation, and fitness resources' },
                { label: '📋 Workload Review', desc: 'Request a workload assessment with your manager' },
                { label: '🏖️ Time Off', desc: 'Consider using your leave balance for rest' },
            ],
        },
        burnout: {
            title: '🔥 Burnout Prevention & Recovery',
            text: 'Signs of burnout are important to address early. Your health matters more than any deadline.',
            links: [
                { label: '🩺 Health Checkup', desc: 'Schedule a wellness checkup (covered by insurance)' },
                { label: '📅 Flexible Schedule', desc: 'Discuss adjusted hours with your manager' },
                { label: '💤 Recovery Leave', desc: 'Explore your sick and wellness leave options' },
                { label: '📞 Talk to HR', desc: 'Confidential discussion about workload' },
            ],
        },
        anxiety: {
            title: '🌿 Anxiety & Mental Health Support',
            text: 'Your mental health is a priority. These resources are confidential and available to you:',
            links: [
                { label: '🧠 Mental Health Helpline', desc: '24/7 confidential support: 1800-XXX-XXXX' },
                { label: '💊 Insurance Coverage', desc: 'Mental health treatment is fully covered' },
                { label: '🧘 Mindfulness Apps', desc: 'Free access to Headspace and Calm' },
                { label: '👥 Peer Support', desc: 'Join the employee wellness community' },
            ],
        },
        sadness: {
            title: '💙 Emotional Wellbeing Support',
            text: "It's okay to not be okay. Here are ways to get the support you deserve:",
            links: [
                { label: '📞 EAP Counseling', desc: '6 free sessions per year for you and family' },
                { label: '🤝 Buddy Program', desc: 'Connect with a supportive colleague' },
                { label: '📋 Accommodation Request', desc: 'Request temporary work adjustments' },
                { label: '🏥 Professional Help', desc: 'Covered under your health insurance' },
            ],
        },
        anger: {
            title: '🤝 Conflict Resolution Resources',
            text: "Feeling frustrated at work is understandable. Here's how we can help resolve things:",
            links: [
                { label: '🗣️ Mediation', desc: 'HR-facilitated conflict resolution' },
                { label: '📝 Formal Grievance', desc: 'Submit through the official channel' },
                { label: '👤 Skip-Level Meeting', desc: 'Meet with your manager\'s manager' },
                { label: '📞 HR Partner', desc: 'Discuss concerns confidentially' },
            ],
        },
        harassment: {
            title: '🛡️ Safety & Protection Resources',
            text: 'Your safety is our top priority. These are available to you immediately:',
            links: [
                { label: '🚨 POSH Committee', desc: 'File a confidential complaint' },
                { label: '📞 Emergency Helpline', desc: '24/7 anonymous: 1800-XXX-XXXX' },
                { label: '⚖️ Legal Support', desc: 'Company-provided legal assistance' },
                { label: '🔒 Interim Measures', desc: 'Request immediate workplace changes' },
            ],
        },
        discrimination: {
            title: '⚖️ Equity & Fairness Resources',
            text: 'Discrimination has no place in our organization. You have the right to a fair workplace:',
            links: [
                { label: '📝 DEI Committee', desc: 'Report to the Diversity & Inclusion team' },
                { label: '🔍 Investigation Request', desc: 'Request a formal investigation' },
                { label: '📞 Ethics Hotline', desc: 'Anonymous reporting available' },
                { label: '⚖️ Ombudsperson', desc: 'Neutral and confidential guidance' },
            ],
        },
        confusion: {
            title: '📚 Guidance & Clarity Resources',
            text: "Let's help you find the clarity you need:",
            links: [
                { label: '🗓️ 1:1 with Manager', desc: 'Schedule a dedicated discussion' },
                { label: '📖 Employee Handbook', desc: 'Comprehensive policy guide' },
                { label: '🎓 Orientation Hub', desc: 'Revisit key company information' },
                { label: '💬 Ask HR', desc: 'Submit your question for a detailed answer' },
            ],
        },
    };

    // ── Greeting Responses ──
    const GREETINGS = {
        keywords: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy', 'greetings', 'hola', 'namaste'],
        responses: [
            "Hello! 👋 Welcome to HR Assist. I'm here to help you with any workplace questions or concerns — from leave policies to career growth, or even if you just need someone to talk to. How can I support you today?",
            "Hi there! 😊 Great to see you. I'm your HR Assist chatbot, ready to help with policies, benefits, career guidance, or any workplace concerns. What's on your mind?",
            "Hey! Welcome! 🌟 I'm here to make your HR experience smooth and supportive. Whether it's about benefits, leave, or something troubling you at work — I'm all ears. How can I help?",
        ],
    };

    // ── Farewell Responses ──
    const FAREWELLS = {
        keywords: ['bye', 'goodbye', 'thank you', 'thanks', 'that helps', 'all good', 'see you', 'take care', 'done', 'nothing else'],
        responses: [
            "You're welcome! 😊 Remember, I'm here 24/7 whenever you need support. Take care of yourself!",
            "Glad I could help! Don't hesitate to come back anytime. Wishing you a wonderful day! ✨",
            "Happy to assist! Remember, your wellbeing matters to us. See you around! 💙",
        ],
    };

    // ── Fallback Responses ──
    const FALLBACKS = [
        "I want to make sure I help you properly. Could you tell me a bit more about what you're looking for? I can assist with:\n\n• 📋 Leave and attendance\n• 💼 Benefits and compensation\n• 🚀 Career development\n• 🤝 Workplace concerns\n• 📖 Company policies\n• 😔 Wellbeing support",
        "I appreciate your message. To give you the most relevant help, could you share more details? I'm knowledgeable about HR policies, benefits, career growth, and employee wellbeing.",
        "Thank you for reaching out! I want to ensure I point you in the right direction. Could you elaborate on your question? I'm here to help with anything HR-related.",
    ];

    /**
     * Detect the topic of the user's message
     */
    function detectTopic(text) {
        const lower = text.toLowerCase();

        // Check greetings first
        if (GREETINGS.keywords.some(kw => lower.includes(kw)) && lower.split(/\s+/).length <= 5) {
            return 'greeting';
        }

        // Check farewells
        if (FAREWELLS.keywords.some(kw => lower.includes(kw)) && lower.split(/\s+/).length <= 8) {
            return 'farewell';
        }

        // Check HR topics
        let bestMatch = null;
        let bestScore = 0;

        for (const [topic, data] of Object.entries(HR_TOPICS)) {
            let score = 0;
            for (const keyword of data.keywords) {
                if (lower.includes(keyword)) {
                    score += keyword.split(' ').length; // Multi-word matches score higher
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestMatch = topic;
            }
        }

        return bestMatch;
    }

    /**
     * Generate a random element from an array
     */
    function randomChoice(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Generate the bot's response
     */
    function generateResponse(userMessage, sentiment) {
        const topic = detectTopic(userMessage);
        let response = '';
        let suggestions = [];

        // Build empathetic prefix for negative sentiment
        if (sentiment.label === 'negative' && sentiment.score < -2) {
            response = randomChoice(EMPATHY_RESPONSES.negative) + '\n\n';
        }

        // Generate topic-specific response
        if (topic === 'greeting') {
            response = randomChoice(GREETINGS.responses);
        } else if (topic === 'farewell') {
            response = randomChoice(FAREWELLS.responses);
        } else if (topic && HR_TOPICS[topic]) {
            response += randomChoice(HR_TOPICS[topic].responses);
            currentTopic = topic;
        } else if (sentiment.label === 'negative') {
            // No specific topic but negative sentiment
            if (!response) {
                response = randomChoice(EMPATHY_RESPONSES.negative) + '\n\n';
            }
            response += "I can sense you're going through something difficult. While I may not have the perfect answer, I want you to know that support is available. Would you like to:\n\n• **Talk about what's bothering you** — I'm here to listen\n• **Access wellness resources** — counseling, EAP, and more\n• **Connect with HR** — for a confidential discussion\n• **Explore company policies** — to understand your rights and options\n\nYou're not alone in this. 💙";
        } else if (sentiment.label === 'positive') {
            if (!topic) {
                response = randomChoice(EMPATHY_RESPONSES.positive) + ' ' + randomChoice(FALLBACKS);
            }
        } else {
            response = randomChoice(FALLBACKS);
        }

        // Determine support suggestions for negative sentiment
        if (sentiment.label === 'negative') {
            negativeSentimentCount++;
            const emotions = SentimentAnalyzer.getDominantEmotions(sentiment.keywords);

            if (emotions.length > 0) {
                // Show the most relevant suggestion
                const primaryEmotion = emotions[0];
                if (SUPPORT_SUGGESTIONS[primaryEmotion]) {
                    suggestions.push(SUPPORT_SUGGESTIONS[primaryEmotion]);
                }
            } else if (negativeSentimentCount >= 2) {
                // General stress support if consistently negative
                suggestions.push(SUPPORT_SUGGESTIONS.stress);
            }
        } else {
            // Reset counter when positive messages come in
            if (sentiment.label === 'positive') {
                negativeSentimentCount = Math.max(0, negativeSentimentCount - 1);
            }
        }

        return { response, suggestions, topic };
    }

    /**
     * Process a user message and return the bot's response
     */
    function processMessage(userMessage) {
        // Analyze sentiment
        const sentiment = SentimentAnalyzer.analyze(userMessage);

        // Track sentiment history
        userSentimentHistory.push({
            text: userMessage,
            sentimentScore: sentiment.score,
            sentimentLabel: sentiment.label,
            timestamp: Date.now(),
        });

        // Generate response
        const { response, suggestions, topic } = generateResponse(userMessage, sentiment);

        // Track conversation
        conversationHistory.push({
            role: 'user',
            message: userMessage,
            sentiment,
            timestamp: Date.now(),
        });

        conversationHistory.push({
            role: 'bot',
            message: response,
            timestamp: Date.now(),
        });

        // Get conversation-level sentiment
        const conversationSentiment = SentimentAnalyzer.analyzeConversation(userSentimentHistory);

        return {
            response,
            sentiment,
            suggestions,
            conversationSentiment,
            topic,
        };
    }

    /**
     * Reset the conversation
     */
    function reset() {
        conversationHistory = [];
        userSentimentHistory = [];
        currentTopic = null;
        negativeSentimentCount = 0;
    }

    /**
     * Get the initial greeting message
     */
    function getGreeting() {
        return "Hello! 👋 I'm **HR Assist**, your friendly workplace companion.\n\nI'm here to help you with:\n• 📋 Leave & attendance policies\n• 💼 Benefits & compensation\n• 🚀 Career development\n• 🤝 Workplace concerns\n• 😊 Wellbeing support\n\nFeel free to ask me anything, or use the quick actions below to get started!";
    }

    return {
        processMessage,
        reset,
        getGreeting,
    };
})();

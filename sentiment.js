/**
 * ============================================
 * SENTIMENT ANALYSIS ENGINE
 * ============================================
 * A client-side sentiment analysis module using
 * lexicon-based NLP with contextual awareness.
 * All processing happens locally — no data leaves
 * the browser.
 */

const SentimentAnalyzer = (() => {
    // ── Lexicon: word → sentiment score ──
    // Scores range from -5 (very negative) to +5 (very positive)
    const LEXICON = {
        // ─── Strongly Positive ───
        'amazing': 4, 'awesome': 4, 'excellent': 4, 'fantastic': 4,
        'wonderful': 4, 'outstanding': 4, 'brilliant': 4, 'thrilled': 4,
        'love': 3, 'great': 3, 'happy': 3, 'enjoy': 3, 'grateful': 3,
        'thankful': 3, 'appreciated': 3, 'excited': 3, 'delighted': 3,
        'proud': 3, 'satisfied': 3, 'pleased': 3, 'motivated': 3,
        'inspired': 3, 'valued': 3, 'rewarding': 3, 'fulfilling': 3,
        'good': 2, 'nice': 2, 'fine': 2, 'okay': 1, 'well': 2,
        'better': 2, 'improved': 2, 'helpful': 2, 'supportive': 2,
        'comfortable': 2, 'confident': 2, 'hopeful': 2, 'positive': 2,
        'productive': 2, 'engaged': 2, 'accomplished': 3, 'succeed': 3,
        'achievement': 3, 'growth': 2, 'progress': 2, 'opportunity': 2,
        'promotion': 3, 'recognition': 3, 'bonus': 2, 'raise': 2,
        'balanced': 2, 'fair': 2, 'respect': 2, 'trust': 2,
        'thanks': 2, 'thank': 2, 'appreciate': 3, 'glad': 2,
        'perfect': 4, 'celebrate': 3, 'success': 3, 'warm': 2,
        'friendly': 2, 'welcome': 2, 'peaceful': 2, 'calm': 2,

        // ─── Strongly Negative ───
        'terrible': -4, 'horrible': -4, 'awful': -4, 'worst': -5,
        'hate': -4, 'despise': -4, 'miserable': -4, 'devastated': -4,
        'furious': -4, 'outraged': -4, 'disgusted': -4, 'appalled': -4,
        'bad': -2, 'poor': -2, 'wrong': -2, 'worse': -3, 'ugly': -3,
        'angry': -3, 'frustrated': -3, 'annoyed': -3, 'irritated': -3,
        'disappointed': -3, 'unhappy': -3, 'upset': -3, 'sad': -3,
        'depressed': -4, 'anxious': -3, 'worried': -3, 'nervous': -2,
        'stressed': -3, 'overwhelmed': -3, 'exhausted': -3, 'burned': -3,
        'burnout': -4, 'overworked': -3, 'underpaid': -3,
        'unfair': -3, 'biased': -3, 'discriminated': -4, 'harassed': -5,
        'bullied': -5, 'hostile': -4, 'toxic': -4, 'abusive': -5,
        'ignored': -3, 'excluded': -3, 'isolated': -3, 'lonely': -3,
        'undervalued': -3, 'unappreciated': -3, 'disrespected': -3,
        'helpless': -3, 'hopeless': -4, 'stuck': -2, 'trapped': -3,
        'quit': -2, 'resign': -3, 'leave': -1, 'fired': -4,
        'terminated': -3, 'demoted': -3, 'rejected': -3,
        'complaint': -2, 'problem': -2, 'issue': -1, 'concern': -1,
        'fear': -3, 'afraid': -3, 'scared': -3, 'threatened': -4,
        'struggling': -3, 'suffer': -3, 'pain': -3, 'hurt': -3,
        'confused': -2, 'lost': -2, 'uncertain': -2, 'unsure': -1,
        'conflict': -3, 'argue': -2, 'fight': -3, 'tension': -2,
        'pressure': -2, 'demanding': -2, 'difficult': -2, 'hard': -1,
        'fail': -3, 'failure': -3, 'mistake': -2, 'error': -1,
        'cry': -3, 'crying': -3, 'tears': -3, 'breakdown': -4,
        'panic': -4, 'dread': -3, 'insomnia': -3, 'sleepless': -3,

        // ─── HR-specific terms ───
        'discrimination': -5, 'harassment': -5, 'retaliation': -4,
        'grievance': -3, 'whistleblower': -2, 'misconduct': -4,
        'violation': -3, 'negligence': -3, 'unsafe': -3,
        'workload': -1, 'overtime': -1, 'deadline': -1,
        'micromanage': -3, 'micromanaged': -3, 'favoritism': -3,
        'nepotism': -3, 'sabotage': -4,
    };

    // ── Negation words that flip sentiment ──
    const NEGATORS = new Set([
        'not', "n't", 'no', 'never', 'neither', 'nobody', 'nothing',
        'nowhere', 'nor', 'cannot', "can't", "won't", "don't",
        "doesn't", "didn't", "isn't", "aren't", "wasn't", "weren't",
        "shouldn't", "wouldn't", "couldn't", 'hardly', 'barely',
        'scarcely', 'seldom', 'rarely'
    ]);

    // ── Intensifiers ──
    const INTENSIFIERS = {
        'very': 1.5, 'really': 1.5, 'extremely': 2.0, 'incredibly': 2.0,
        'absolutely': 2.0, 'totally': 1.5, 'completely': 1.5,
        'so': 1.3, 'quite': 1.2, 'rather': 1.1, 'pretty': 1.2,
        'deeply': 1.5, 'highly': 1.5, 'terribly': 1.5, 'super': 1.5,
        'truly': 1.3, 'utterly': 2.0, 'seriously': 1.5,
    };

    // ── Emoji sentiment ──
    const EMOJI_SCORES = {
        '😀': 3, '😃': 3, '😄': 3, '😁': 3, '😊': 3,
        '🥰': 4, '😍': 4, '🤩': 4, '❤️': 3, '💕': 3,
        '👍': 2, '👏': 2, '🎉': 3, '✨': 2, '🙏': 2,
        '💪': 2, '🌟': 2, '😎': 2, '🤗': 3,
        '😢': -3, '😭': -4, '😡': -4, '🤬': -5, '😤': -3,
        '😰': -3, '😨': -3, '😱': -4, '😞': -3, '😔': -3,
        '💔': -3, '😫': -3, '😩': -3, '🤮': -4, '😠': -3,
        '😟': -2, '🥺': -2, '😣': -2, '😖': -2,
        '😐': 0, '🤔': 0, '😶': 0,
    };

    /**
     * Tokenize input text into processable words
     */
    function tokenize(text) {
        return text.toLowerCase()
            .replace(/[^\w\s''-]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 0);
    }

    /**
     * Extract emojis from text
     */
    function extractEmojis(text) {
        const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FEFF}\u{1F900}-\u{1F9FF}\u{200D}\u{20E3}\u{2764}❤️💕💔]/gu;
        return text.match(emojiRegex) || [];
    }

    /**
     * Analyze sentiment of a single message
     * Returns: { score, comparative, label, confidence, keywords }
     */
    function analyze(text) {
        if (!text || typeof text !== 'string') {
            return { score: 0, comparative: 0, label: 'neutral', confidence: 0, keywords: [] };
        }

        const tokens = tokenize(text);
        const emojis = extractEmojis(text);
        let totalScore = 0;
        let scoredWords = 0;
        const keywords = [];
        const isQuestion = text.trim().endsWith('?');

        // Process words with context window
        for (let i = 0; i < tokens.length; i++) {
            const word = tokens[i];
            let wordScore = LEXICON[word] || 0;

            if (wordScore === 0) continue;

            // Check for negation in previous 3 words
            let negated = false;
            for (let j = Math.max(0, i - 3); j < i; j++) {
                const prevToken = tokens[j];
                if (NEGATORS.has(prevToken) || prevToken.endsWith("n't")) {
                    negated = true;
                    break;
                }
            }

            // Check for intensifiers in previous 2 words
            let intensifier = 1.0;
            for (let j = Math.max(0, i - 2); j < i; j++) {
                if (INTENSIFIERS[tokens[j]]) {
                    intensifier = INTENSIFIERS[tokens[j]];
                    break;
                }
            }

            if (negated) {
                wordScore = -wordScore * 0.75;
            }
            wordScore *= intensifier;

            totalScore += wordScore;
            scoredWords++;
            keywords.push({ word, score: wordScore, negated });
        }

        // Add emoji scores
        for (const emoji of emojis) {
            const emojiScore = EMOJI_SCORES[emoji];
            if (emojiScore !== undefined) {
                totalScore += emojiScore;
                scoredWords++;
            }
        }

        // Questions dampen sentiment slightly
        if (isQuestion && Math.abs(totalScore) < 3) {
            totalScore *= 0.7;
        }

        // Calculate comparative score (normalized by token count)
        const comparative = tokens.length > 0 ? totalScore / tokens.length : 0;

        // Determine label and confidence
        let label, confidence;
        const absScore = Math.abs(totalScore);

        if (totalScore > 1) {
            label = 'positive';
            confidence = Math.min(absScore / 8, 1);
        } else if (totalScore < -1) {
            label = 'negative';
            confidence = Math.min(absScore / 8, 1);
        } else {
            label = 'neutral';
            confidence = 1 - Math.min(absScore / 2, 0.9);
        }

        return {
            score: Math.round(totalScore * 100) / 100,
            comparative: Math.round(comparative * 1000) / 1000,
            label,
            confidence: Math.round(confidence * 100) / 100,
            keywords: keywords.sort((a, b) => Math.abs(b.score) - Math.abs(a.score)).slice(0, 5),
        };
    }

    /**
     * Analyze overall conversation sentiment from multiple messages
     */
    function analyzeConversation(messages) {
        if (!messages || messages.length === 0) {
            return { overallLabel: 'neutral', overallScore: 0, trend: 'stable' };
        }

        // Weight recent messages more heavily
        const weightedScores = messages.map((msg, i) => {
            const weight = 0.5 + (0.5 * (i + 1) / messages.length);
            return msg.sentimentScore * weight;
        });

        const overallScore = weightedScores.reduce((a, b) => a + b, 0) / messages.length;

        // Determine trend
        let trend = 'stable';
        if (messages.length >= 3) {
            const recentAvg = messages.slice(-2).reduce((sum, m) => sum + m.sentimentScore, 0) / 2;
            const earlierAvg = messages.slice(0, -2).reduce((sum, m) => sum + m.sentimentScore, 0) / Math.max(messages.length - 2, 1);
            if (recentAvg - earlierAvg > 1.5) trend = 'improving';
            else if (recentAvg - earlierAvg < -1.5) trend = 'declining';
        }

        let overallLabel;
        if (overallScore > 1) overallLabel = 'positive';
        else if (overallScore < -1) overallLabel = 'negative';
        else overallLabel = 'neutral';

        return { overallLabel, overallScore: Math.round(overallScore * 100) / 100, trend };
    }

    /**
     * Get the dominant negative emotions from keywords
     */
    function getDominantEmotions(keywords) {
        const emotionMap = {
            'stressed': 'stress', 'overwhelmed': 'stress', 'pressure': 'stress',
            'burnout': 'burnout', 'exhausted': 'burnout', 'overworked': 'burnout',
            'anxious': 'anxiety', 'worried': 'anxiety', 'nervous': 'anxiety',
            'afraid': 'anxiety', 'scared': 'anxiety', 'fear': 'anxiety',
            'panic': 'anxiety',
            'sad': 'sadness', 'depressed': 'sadness', 'unhappy': 'sadness',
            'lonely': 'sadness', 'isolated': 'sadness', 'hopeless': 'sadness',
            'cry': 'sadness', 'crying': 'sadness',
            'angry': 'anger', 'frustrated': 'anger', 'furious': 'anger',
            'annoyed': 'anger', 'irritated': 'anger', 'outraged': 'anger',
            'harassed': 'harassment', 'bullied': 'harassment', 'hostile': 'harassment',
            'toxic': 'harassment', 'abusive': 'harassment',
            'discrimination': 'discrimination', 'discriminated': 'discrimination',
            'biased': 'discrimination', 'unfair': 'discrimination',
            'favoritism': 'discrimination', 'nepotism': 'discrimination',
            'confused': 'confusion', 'lost': 'confusion', 'uncertain': 'confusion',
            'stuck': 'confusion',
        };

        const emotions = new Set();
        for (const kw of keywords) {
            const emotion = emotionMap[kw.word];
            if (emotion) emotions.add(emotion);
        }
        return Array.from(emotions);
    }

    // Public API
    return {
        analyze,
        analyzeConversation,
        getDominantEmotions,
    };
})();

/**
 * ============================================
 * APP CONTROLLER
 * ============================================
 * Orchestrates the UI, connects the chatbot
 * engine with sentiment analysis, and manages
 * all DOM interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ── DOM References ──
    const widget = document.getElementById('chatbot-widget');
    const toggleBtn = document.getElementById('chatbot-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');
    const chatClear = document.getElementById('chat-clear');
    const chatMinimize = document.getElementById('chat-minimize');
    const quickActions = document.getElementById('quick-actions');
    const sentimentBar = document.getElementById('sentiment-bar');
    const sentimentEmoji = document.getElementById('sentiment-emoji');
    const sentimentText = document.getElementById('sentiment-text');
    const sentimentFill = document.getElementById('sentiment-fill');

    let isOpen = false;
    let isTyping = false;
    let messageCount = 0;

    // ── Toggle Chat Window ──
    function toggleChat() {
        isOpen = !isOpen;
        widget.classList.toggle('active', isOpen);
        toggleBtn.setAttribute('aria-label', isOpen ? 'Close HR Assist Chat' : 'Open HR Assist Chat');

        if (isOpen && messageCount === 0) {
            // Show welcome message on first open
            setTimeout(() => {
                addBotMessage(HRChatbot.getGreeting());
            }, 400);
        }

        if (isOpen) {
            setTimeout(() => chatInput.focus(), 500);
        }
    }

    toggleBtn.addEventListener('click', toggleChat);
    chatMinimize.addEventListener('click', toggleChat);

    // ── Clear Conversation ──
    chatClear.addEventListener('click', () => {
        if (messageCount === 0) return;

        // Animate messages out
        const messages = chatMessages.querySelectorAll('.message');
        messages.forEach((msg, i) => {
            msg.style.transition = `opacity 0.2s ease ${i * 0.05}s, transform 0.2s ease ${i * 0.05}s`;
            msg.style.opacity = '0';
            msg.style.transform = 'translateY(-10px)';
        });

        setTimeout(() => {
            chatMessages.innerHTML = '';
            messageCount = 0;
            HRChatbot.reset();
            updateSentimentBar('neutral', 0);
            quickActions.classList.remove('hidden');

            // Re-show greeting
            setTimeout(() => addBotMessage(HRChatbot.getGreeting()), 200);
        }, messages.length * 50 + 300);
    });

    // ── Send Message ──
    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text || isTyping) return;

        // Add user message to UI
        addUserMessage(text);

        // Clear input
        chatInput.value = '';
        chatInput.style.height = 'auto';
        chatSend.disabled = true;

        // Hide quick actions after first message
        quickActions.classList.add('hidden');

        // Show typing indicator
        showTyping();

        // Process with delay for natural feel
        const delay = Math.min(800 + text.length * 15, 2500);
        setTimeout(() => {
            hideTyping();
            const result = HRChatbot.processMessage(text);

            // Add bot response
            addBotMessage(result.response, result.sentiment, result.suggestions);

            // Update sentiment bar
            updateSentimentBar(
                result.conversationSentiment.overallLabel,
                result.conversationSentiment.overallScore
            );
        }, delay);
    }

    chatSend.addEventListener('click', sendMessage);

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // ── Auto-resize textarea ──
    chatInput.addEventListener('input', () => {
        chatSend.disabled = chatInput.value.trim().length === 0;
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 100) + 'px';
    });

    // ── Quick Action Buttons ──
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            chatInput.value = btn.dataset.query;
            chatSend.disabled = false;
            sendMessage();
        });
    });

    // ── Add User Message to DOM ──
    function addUserMessage(text) {
        messageCount++;
        const sentiment = SentimentAnalyzer.analyze(text);

        const msgEl = document.createElement('div');
        msgEl.className = 'message user';
        msgEl.id = `message-${messageCount}`;

        const sentimentBadge = createSentimentBadge(sentiment);

        msgEl.innerHTML = `
            <div class="message-avatar">You</div>
            <div class="message-content">
                <div class="message-bubble">${escapeHtml(text)}</div>
                ${sentimentBadge}
                <span class="message-time">${formatTime()}</span>
            </div>
        `;

        chatMessages.appendChild(msgEl);
        scrollToBottom();
    }

    // ── Add Bot Message to DOM ──
    function addBotMessage(text, sentiment = null, suggestions = []) {
        messageCount++;

        const msgEl = document.createElement('div');
        msgEl.className = 'message bot';
        msgEl.id = `message-${messageCount}`;

        // Parse markdown-like formatting
        const formattedText = formatBotText(text);

        let suggestionsHtml = '';
        if (suggestions && suggestions.length > 0) {
            suggestionsHtml = suggestions.map(s => `
                <div class="suggestion-card ${s.title.includes('Burnout') || s.title.includes('Stress') ? 'wellness' : ''}">
                    <div class="suggestion-title">${s.title}</div>
                    <div class="suggestion-text">${s.text}</div>
                    <div class="suggestion-links">
                        ${s.links.map(l => `
                            <span class="suggestion-link" tabindex="0" role="button" title="${l.desc}">
                                ${l.label}
                            </span>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }

        msgEl.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="message-bubble">${formattedText}</div>
                ${suggestionsHtml}
                <span class="message-time">${formatTime()}</span>
            </div>
        `;

        chatMessages.appendChild(msgEl);
        scrollToBottom();
    }

    // ── Sentiment Badge ──
    function createSentimentBadge(sentiment) {
        if (!sentiment || sentiment.label === 'neutral') {
            return `<div class="message-sentiment neutral">
                <span class="sentiment-indicator neutral"></span> Neutral
            </div>`;
        }

        const label = sentiment.label === 'positive' ? 'Positive' : 'Negative';
        const emoji = sentiment.label === 'positive' ? '😊' : '😟';

        return `<div class="message-sentiment ${sentiment.label}">
            <span class="sentiment-indicator ${sentiment.label}"></span> ${emoji} ${label}
        </div>`;
    }

    // ── Update Sentiment Bar ──
    function updateSentimentBar(label, score) {
        sentimentBar.className = 'sentiment-bar ' + label;
        sentimentFill.className = 'sentiment-fill ' + label;

        const emojis = {
            positive: '😊',
            negative: '😟',
            neutral: '😐'
        };

        const labels = {
            positive: 'Conversation mood: Positive',
            negative: 'Conversation mood: Needs attention',
            neutral: 'Conversation mood: Neutral'
        };

        sentimentEmoji.textContent = emojis[label] || '😐';
        sentimentText.textContent = labels[label] || labels.neutral;
    }

    // ── Typing Indicator ──
    function showTyping() {
        isTyping = true;
        const typingEl = document.createElement('div');
        typingEl.className = 'message bot';
        typingEl.id = 'typing-indicator';
        typingEl.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="typing-indicator">
                        <span class="typing-dot"></span>
                        <span class="typing-dot"></span>
                        <span class="typing-dot"></span>
                    </div>
                </div>
            </div>
        `;
        chatMessages.appendChild(typingEl);
        scrollToBottom();
    }

    function hideTyping() {
        isTyping = false;
        const typingEl = document.getElementById('typing-indicator');
        if (typingEl) typingEl.remove();
    }

    // ── Utility Functions ──
    function scrollToBottom() {
        requestAnimationFrame(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    }

    function formatTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatBotText(text) {
        // Basic markdown-like formatting
        return text
            // Bold
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Lists
            .replace(/^• (.+)$/gm, '<span style="display:block;padding:2px 0 2px 8px;">• $1</span>')
            // Numbered lists
            .replace(/^(\d+)\. (.+)$/gm, '<span style="display:block;padding:2px 0 2px 8px;">$1. $2</span>')
            // Line breaks
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n/g, '<br>');
    }

    // ── Intersection Observer for Feature Cards ──
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.feature-card, .step').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });

    // ── Keyboard: Escape closes chat ──
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) {
            toggleChat();
        }
    });

    // ── Stat Counter Animation ──
    function animateCounters() {
        document.querySelectorAll('.stat-number[data-count]').forEach(el => {
            const target = parseInt(el.dataset.count);
            let current = 0;
            const duration = 1500;
            const step = target / (duration / 16);

            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                el.textContent = Math.floor(current);
            }, 16);
        });
    }

    // Animate counters when hero section is visible
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                heroObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) heroObserver.observe(heroStats);
});

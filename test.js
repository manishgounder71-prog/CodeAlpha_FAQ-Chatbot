        // FAQ Database
        const faqData = [
            { q: "What is Machine Learning?", a: "Machine Learning (ML) is a branch of artificial intelligence (AI) and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy." },
            { q: "What is Deep Learning?", a: "Deep Learning is a subset of machine learning based on artificial neural networks. It uses multiple layers to progressively extract higher-level features from raw input." },
            { q: "What is NLP?", a: "Natural Language Processing (NLP) is a field of AI that gives machines the ability to read, understand, and derive meaning from human languages." },
            { q: "Why is Python used in AI?", a: "Python is preferred for AI because of its simplicity, readability, and extensive libraries like NumPy, Pandas, Scikit-learn, TensorFlow, and PyTorch." },
            { q: "What is a Neural Network?", a: "A neural network is a series of algorithms that endeavors to recognize underlying relationships in a set of data through a process that mimics the way the human brain operates." },
            { q: "What is Supervised Learning?", a: "Supervised learning is an ML approach where models are trained using labeled data, meaning the input is paired with the correct output." },
            { q: "What is Unsupervised Learning?", a: "Unsupervised learning is a type of machine learning that looks for previously unknown patterns in a data set without pre-existing labels." },
            { q: "What is Reinforcement Learning?", a: "Reinforcement learning is a type of machine learning where an agent learns to make decisions by performing certain actions and receiving rewards or penalties." },
            { q: "What is Computer Vision?", a: "Computer vision is a field of AI that enables computers and systems to derive meaningful information from digital images, videos, and other visual inputs." },
            { q: "What is Big Data?", a: "Big data refers to extremely large data sets that may be analyzed computationally to reveal patterns, trends, and associations, especially relating to human behavior and interactions." },
            { q: "What is an Algorithm?", a: "An algorithm is a finite sequence of rigorous instructions, typically used to solve a class of specific problems or to perform a computation." },
            { q: "What is Overfitting?", a: "Overfitting occurs when a statistical model or machine learning algorithm captures the noise of the data rather than the intended outputs, leading to poor generalization." },
            { q: "What is a Chatbot?", a: "A chatbot is a software application used to conduct an on-line chat conversation via text or text-to-speech, in lieu of providing direct contact with a live human agent." },
            { q: "What is Generative AI?", a: "Generative AI refers to algorithms (such as ChatGPT) that can be used to create new content, including audio, code, images, text, simulations, and videos." },
            { q: "What is a Tensor?", a: "In AI, a tensor is a multi-dimensional array of numbers that is used as a fundamental data structure in deep learning frameworks like TensorFlow." },
            { q: "What is Backpropagation?", a: "Backpropagation is a widely used algorithm in training feedforward neural networks to calculate the gradient of the loss function with respect to the weights." },
            { q: "What is Bias in AI?", a: "AI bias occurs when an algorithm produces results that are systemically prejudiced due to erroneous assumptions in the machine learning process." },
            { q: "What is an Epoch?", a: "In machine learning, an epoch is one complete pass of the entire training dataset through the algorithm." },
            { q: "What is Data Mining?", a: "Data mining is the process of discovering patterns in large data sets involving methods at the intersection of machine learning, statistics, and database systems." },
            { q: "What is Scikit-learn?", a: "Scikit-learn is a free software machine learning library for the Python programming language, featuring various classification, regression, and clustering algorithms." }
        ];

        const chatWindow = document.getElementById('chat-window');
        const dynamicMessages = document.getElementById('dynamic-messages');
        const userInput = document.getElementById('user-input');
        const sendBtn = document.getElementById('send-btn');
        const typingIndicator = document.getElementById('typing-indicator');

        // Simple NLP Processing
        function preprocess(text) {
            return text.toLowerCase()
                .replace(/[^\w\s]/gi, '')
                .split(' ')
                .filter(word => word.length > 0);
        }

        function getTF(tokens) {
            const tf = {};
            tokens.forEach(word => {
                tf[word] = (tf[word] || 0) + 1;
            });
            return tf;
        }

        function cosineSimilarity(tf1, tf2) {
            const words = new Set([...Object.keys(tf1), ...Object.keys(tf2)]);
            let dotProduct = 0;
            let mag1 = 0;
            let mag2 = 0;
            words.forEach(word => {
                const val1 = tf1[word] || 0;
                const val2 = tf2[word] || 0;
                dotProduct += val1 * val2;
                mag1 += val1 * val1;
                mag2 += val2 * val2;
            });
            return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2) || 1);
        }

        function findBestMatch(input) {
            const inputTokens = preprocess(input);
            const inputTF = getTF(inputTokens);
            
            let bestMatch = null;
            let maxScore = 0;

            faqData.forEach(item => {
                const qTokens = preprocess(item.q);
                const qTF = getTF(qTokens);
                const score = cosineSimilarity(inputTF, qTF);
                
                if (score > maxScore) {
                    maxScore = score;
                    bestMatch = item;
                }
            });

            if (maxScore > 0.2) {
                return { isMatch: true, text: bestMatch.a };
            } else {
                return { isMatch: false, text: "Sorry, I don't have an answer for that. Try asking about AI, ML, deep learning, NLP, or Python!" };
            }
        }

        async function fetchAIResponse(question) {
            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ question: question })
                });
                const data = await response.json();
                if (data.choices && data.choices.length > 0) {
                    return data.choices[0].message.content;
                } else if (data.error) {
                    return "API Error: " + (data.error.message || data.error);
                }
                return "Sorry, I couldn't understand the response from the AI.";
            } catch (err) {
                return "Error connecting to AI API: " + err.message;
            }
        }

        function escapeHTML(str) {
            return String(str).replace(/[&<>'"]/g, 
                tag => ({
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    "'": '&#39;',
                    '"': '&quot;'
                }[tag] || tag)
            );
        }

        function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

        function toggleSaveMessage(btn) {
            const msgId = btn.dataset.msgId;
            const text = btn.dataset.text;
            const timestamp = btn.dataset.timestamp;
            const icon = btn.querySelector('.material-symbols-outlined');
            const idx = savedMessages.findIndex(m => m.msgId === msgId);
            if (idx > -1) {
                savedMessages.splice(idx, 1);
                icon.textContent = 'bookmark_border';
                icon.classList.remove('text-[#00694c]');
                icon.classList.add('text-gray-400');
                showToast('Message removed from saved.');
            } else {
                savedMessages.push({ msgId, text, timestamp, sessionId: currentSessionId, savedAt: new Date().toISOString() });
                icon.textContent = 'bookmark';
                icon.classList.remove('text-gray-400');
                icon.classList.add('text-[#00694c]');
                showToast('Message saved!');
            }
            localStorage.setItem(SAVED_KEY, JSON.stringify(savedMessages));
        }

        function addMessage(text, isUser = false) {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const msgId = genId();
            const messageDiv = document.createElement('div');
            messageDiv.className = `flex items-start gap-4 message-entry ${isUser ? 'flex-row-reverse' : ''}`;
            messageDiv.dataset.msgId = msgId;
            
            const avatar = isUser ? 
                `<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0 text-on-secondary-container font-bold text-sm">JD</div>` :
                `<div class="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-primary text-xl" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
                </div>`;

            const bubbleClass = isUser ? 
                `bg-primary text-white p-bubble-padding rounded-tl-xl rounded-bl-xl rounded-br-xl shadow-md` :
                `bg-surface-container-lowest border border-outline-variant p-bubble-padding rounded-tr-xl rounded-bl-xl rounded-br-xl shadow-sm`;

            const safeText = escapeHTML(text);
            const isSaved = savedMessages.some(m => m.msgId === msgId);
            const bookmarkIcon = isUser ? '' : `<button class="bookmark-btn ml-1 align-middle opacity-0 group-hover:opacity-100 transition-opacity" data-msg-id="${msgId}" data-text="${safeText}" data-timestamp="${timestamp}" title="Save message" onclick="toggleSaveMessage(this)"><span class="material-symbols-outlined text-sm ${isSaved ? 'text-[#00694c]' : 'text-gray-400'}">${isSaved ? 'bookmark' : 'bookmark_border'}</span></button>`;

            messageDiv.innerHTML = `
                ${avatar}
                <div class="flex flex-col gap-1 max-w-[80%] ${isUser ? 'items-end' : ''}">
                    <div class="${bubbleClass} group">
                        <p class="font-body-md whitespace-pre-wrap">${safeText}${bookmarkIcon}</p>
                    </div>
                    <span class="text-[10px] font-label-sm text-on-surface-variant uppercase ${isUser ? 'mr-1' : 'ml-1'}">${isUser ? 'You' : 'Support AI'} • ${timestamp}</span>
                </div>
            `;
            
            dynamicMessages.appendChild(messageDiv);
            chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'smooth' });
            saveMessages();
        }

        async function handleSend() {
            const text = userInput.value.trim();
            if (!text) return;

            addMessage(text, true);
            userInput.value = '';
            
            typingIndicator.classList.remove('hidden');
            chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'smooth' });

            const localResponse = findBestMatch(text);

            if (localResponse.isMatch) {
                setTimeout(() => {
                    typingIndicator.classList.add('hidden');
                    addMessage(localResponse.text);
                }, 1000);
            } else {
                const apiResponse = await fetchAIResponse(text);
                typingIndicator.classList.add('hidden');
                addMessage(apiResponse);
            }
        }

        function handleQuickQuestion(text) {
            userInput.value = text;
            handleSend();
        }

        sendBtn.addEventListener('click', handleSend);
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSend();
        });

        userInput.addEventListener('input', () => {
            if (userInput.value.length > 0) {
                sendBtn.classList.remove('text-on-surface-variant');
                sendBtn.classList.add('bg-primary', 'text-white');
            } else {
                sendBtn.classList.add('text-on-surface-variant');
                sendBtn.classList.remove('bg-primary', 'text-white');
            }
        });

        // -------------------------
        // SESSION MANAGEMENT
        // -------------------------

        const SESSION_INDEX_KEY = 'chat_sessions_index';
        const SESSION_CURRENT_KEY = 'chat_current_session';
        const SESSION_PREFIX = 'chat_session_';
        const SAVED_KEY = 'chat_saved_messages';

        let sessions = [];
        let currentSessionId = null;
        let savedMessages = [];

        function loadSessions() {
            try {
                sessions = JSON.parse(localStorage.getItem(SESSION_INDEX_KEY)) || [];
                savedMessages = JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
                currentSessionId = localStorage.getItem(SESSION_CURRENT_KEY);
            } catch(e) { sessions = []; savedMessages = []; }
            if (!sessions.length) {
                currentSessionId = genId();
                sessions.push({ id: currentSessionId, title: 'Chat', updatedAt: new Date().toISOString() });
                saveSessionIndex();
                localStorage.setItem(SESSION_CURRENT_KEY, currentSessionId);
            } else if (!sessions.find(s => s.id === currentSessionId)) {
                currentSessionId = sessions[0].id;
                localStorage.setItem(SESSION_CURRENT_KEY, currentSessionId);
            }
            loadCurrentSession();
        }

        function saveSessionIndex() {
            localStorage.setItem(SESSION_INDEX_KEY, JSON.stringify(sessions));
        }

        function getCurrentSession() {
            return sessions.find(s => s.id === currentSessionId) || sessions[0];
        }

        function saveMessages() {
            const typingInd = document.getElementById('typing-indicator');
            let wasVisible = false;
            if (typingInd && !typingInd.classList.contains('hidden')) {
                wasVisible = true;
                typingInd.classList.add('hidden');
            }
            const html = dynamicMessages.innerHTML;
            if (currentSessionId) {
                localStorage.setItem(SESSION_PREFIX + currentSessionId, html);
            }
            const session = getCurrentSession();
            if (session) {
                const firstMsg = dynamicMessages.querySelector('.flex-row-reverse .whitespace-pre-wrap');
                if (firstMsg && session.title === 'Chat') {
                    session.title = firstMsg.textContent.slice(0, 45) + (firstMsg.textContent.length > 45 ? '...' : '');
                }
                session.updatedAt = new Date().toISOString();
                saveSessionIndex();
            }
            if (wasVisible && typingInd) typingInd.classList.remove('hidden');
        }

        function loadCurrentSession() {
            if (!currentSessionId) return;
            const html = localStorage.getItem(SESSION_PREFIX + currentSessionId);
            dynamicMessages.innerHTML = html || '';
            chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'auto' });
        }

        function newSession() {
            currentSessionId = genId();
            sessions.unshift({ id: currentSessionId, title: 'Chat', updatedAt: new Date().toISOString() });
            localStorage.setItem(SESSION_CURRENT_KEY, currentSessionId);
            saveSessionIndex();
            dynamicMessages.innerHTML = '';
        }

        function switchSession(id) {
            saveMessages();
            currentSessionId = id;
            localStorage.setItem(SESSION_CURRENT_KEY, id);
            loadCurrentSession();
        }

        function deleteSession(id) {
            sessions = sessions.filter(s => s.id !== id);
            localStorage.removeItem(SESSION_PREFIX + id);
            saveSessionIndex();
            if (sessions.length === 0) {
                newSession();
            } else if (id === currentSessionId) {
                switchSession(sessions[0].id);
            }
        }

        loadSessions();

        // 2. Toast Notification System
        function showToast(message) {
            const toast = document.createElement('div');
            toast.className = 'fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-4 py-2 rounded-lg shadow-lg text-sm z-50 transition-opacity duration-300 opacity-0';
            toast.textContent = message;
            document.body.appendChild(toast);
            requestAnimationFrame(() => toast.classList.remove('opacity-0'));
            setTimeout(() => {
                toast.classList.add('opacity-0');
                setTimeout(() => toast.remove(), 300);
            }, 2500);
        }

        function openModal(id) {
            const el = document.getElementById(id);
            el.style.display = 'flex';
            setTimeout(() => el.classList.add('open'), 10);
        }

        function closeModal(id) {
            const el = document.getElementById(id);
            el.classList.remove('open');
            setTimeout(() => el.style.display = 'none', 200);
        }

        // 3. Help Center Modal
        const helpOverlay = document.getElementById('help-overlay');
        const helpChips = document.getElementById('help-chips');
        const helpSearch = document.getElementById('help-search-input');
        const helpClose = document.getElementById('help-close');

        function renderHelpChips(filter = '') {
            helpChips.innerHTML = '';
            const filtered = filter
                ? faqData.filter(item => item.q.toLowerCase().includes(filter.toLowerCase()))
                : faqData;
            if (filtered.length === 0) {
                helpChips.innerHTML = '<span class="text-sm text-gray-400 py-4">No matching topics found.</span>';
                return;
            }
            filtered.forEach(item => {
                const chip = document.createElement('button');
                chip.className = 'help-chip px-3 py-1.5 rounded-full border border-gray-300 bg-white text-sm text-gray-700';
                chip.textContent = item.q;
                chip.addEventListener('click', () => {
                    helpOverlay.classList.remove('open');
                    helpOverlay.style.display = 'none';
                    handleQuickQuestion(item.q);
                });
                helpChips.appendChild(chip);
            });
        }

        document.getElementById('help-center-btn').addEventListener('click', () => {
            renderHelpChips();
            helpSearch.value = '';
            openModal('help-overlay');
        });
        helpClose.addEventListener('click', () => closeModal('help-overlay'));
        helpOverlay.addEventListener('click', (e) => { if (e.target === helpOverlay) closeModal('help-overlay'); });
        helpSearch.addEventListener('input', () => renderHelpChips(helpSearch.value));

        // 4. Nav: Current Chat
        function highlightNav(activeId) {
            ['nav-current','nav-history','nav-saved','nav-settings'].forEach(id => {
                const el = document.getElementById(id);
                if (id === activeId) {
                    el.className = 'flex items-center gap-3 px-4 py-3 bg-secondary-container text-on-secondary-container rounded-lg font-bold hover:translate-x-1 duration-200';
                } else {
                    el.className = 'flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all hover:translate-x-1 duration-200';
                }
            });
        }

        document.getElementById('nav-current').addEventListener('click', (e) => {
            e.preventDefault();
            highlightNav('nav-current');
            chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'smooth' });
        });

        // 5. Nav: History
        function renderHistory() {
            const list = document.getElementById('history-list');
            if (!sessions.length) {
                list.innerHTML = '<div class="text-sm text-gray-400 text-center py-8">No chat history yet.</div>';
                return;
            }
            list.innerHTML = sessions.map(s => {
                const isActive = s.id === currentSessionId;
                const date = new Date(s.updatedAt);
                const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
                return `<div class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors ${isActive ? 'bg-gray-50 border border-gray-200' : ''}">
                    <div class="flex-1 min-w-0 cursor-pointer" onclick="switchSession('${s.id}'); closeModal('history-overlay'); highlightNav('nav-current');">
                        <p class="text-sm font-medium text-gray-800 truncate">${escapeHTML(s.title)}</p>
                        <p class="text-xs text-gray-400 mt-0.5">${dateStr}</p>
                    </div>
                    <button class="p-1.5 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ml-2" onclick="event.stopPropagation(); if(confirm('Delete this chat?')){ deleteSession('${s.id}'); renderHistory(); showToast('Chat deleted.'); }" title="Delete">
                        <span class="material-symbols-outlined text-sm">delete</span>
                    </button>
                </div>`;
            }).join('');
        }

        document.getElementById('nav-history').addEventListener('click', (e) => {
            e.preventDefault();
            highlightNav('nav-history');
            renderHistory();
            openModal('history-overlay');
        });
        document.getElementById('history-new-chat').addEventListener('click', () => {
            newSession();
            closeModal('history-overlay');
            highlightNav('nav-current');
            showToast('New chat started.');
        });
        document.getElementById('history-clear-all').addEventListener('click', () => {
            if (confirm('Delete all chat history? This cannot be undone.')) {
                sessions.forEach(s => localStorage.removeItem(SESSION_PREFIX + s.id));
                sessions = [];
                savedMessages = [];
                localStorage.setItem(SAVED_KEY, '[]');
                newSession();
                closeModal('history-overlay');
                highlightNav('nav-current');
                showToast('All data cleared.');
            }
        });

        // 6. Nav: Saved
        function renderSaved() {
            const list = document.getElementById('saved-list');
            if (!savedMessages.length) {
                list.innerHTML = '<div class="text-sm text-gray-400 text-center py-8">No saved messages yet. Click the bookmark icon on bot replies to save them.</div>';
                return;
            }
            list.innerHTML = savedMessages.map((m, i) => `
                <div class="p-3 rounded-lg bg-gray-50 mb-2 border border-gray-100">
                    <p class="text-sm text-gray-700">${escapeHTML(m.text)}</p>
                    <div class="flex items-center justify-between mt-2">
                        <span class="text-xs text-gray-400">Saved ${m.timestamp ? 'at ' + m.timestamp : ''}</span>
                        <button class="p-1 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" onclick="savedMessages.splice(${i},1); localStorage.setItem('${SAVED_KEY}', JSON.stringify(savedMessages)); renderSaved(); showToast('Removed from saved.');" title="Remove">
                            <span class="material-symbols-outlined text-sm">delete</span>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        document.getElementById('nav-saved').addEventListener('click', (e) => {
            e.preventDefault();
            highlightNav('nav-saved');
            renderSaved();
            openModal('saved-overlay');
        });

        // 7. Nav: Settings
        document.getElementById('nav-settings').addEventListener('click', (e) => {
            e.preventDefault();
            highlightNav('nav-settings');
            openModal('settings-overlay');
        });

        document.getElementById('settings-clear-session').addEventListener('click', () => {
            if (confirm('Clear all messages in the current chat?')) {
                const session = getCurrentSession();
                if (session) {
                    localStorage.removeItem(SESSION_PREFIX + currentSessionId);
                    dynamicMessages.innerHTML = '';
                    showToast('Current chat cleared.');
                }
            }
        });
        document.getElementById('settings-clear-all').addEventListener('click', () => {
            if (confirm('Delete ALL data including all chats and saved messages?')) {
                sessions.forEach(s => localStorage.removeItem(SESSION_PREFIX + s.id));
                localStorage.removeItem(SESSION_INDEX_KEY);
                localStorage.removeItem(SESSION_CURRENT_KEY);
                localStorage.removeItem(SAVED_KEY);
                sessions = []; savedMessages = [];
                newSession();
                highlightNav('nav-current');
                showToast('All data deleted.');
            }
        });

        const darkToggle = document.getElementById('dark-mode-toggle');
        function setDarkMode(enabled) {
            const track = darkToggle;
            const thumb = track.querySelector('span');
            if (enabled) {
                document.documentElement.classList.add('dark');
                track.style.backgroundColor = '#00694c';
                thumb.style.transform = 'translateX(20px)';
                track.setAttribute('aria-checked', 'true');
            } else {
                document.documentElement.classList.remove('dark');
                track.style.backgroundColor = '#e5e7eb';
                thumb.style.transform = 'translateX(0)';
                track.setAttribute('aria-checked', 'false');
            }
            localStorage.setItem('darkMode', enabled ? 'true' : 'false');
        }
        setDarkMode(localStorage.getItem('darkMode') === 'true');
        darkToggle.addEventListener('click', () => {
            setDarkMode(localStorage.getItem('darkMode') !== 'true');
        });

        // 8. UI Buttons Event Listeners
        document.getElementById('btn-refresh').addEventListener('click', () => {
            if (confirm('Clear the current chat?')) {
                const session = getCurrentSession();
                if (session) {
                    localStorage.removeItem(SESSION_PREFIX + currentSessionId);
                    dynamicMessages.innerHTML = '';
                    showToast('Chat cleared!');
                }
            }
        });

        document.getElementById('btn-more').addEventListener('click', () => {
            showToast('More options menu coming soon.');
        });

        document.getElementById('btn-attach').addEventListener('click', () => {
            showToast('File attachments are disabled in this demo.');
        });

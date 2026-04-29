    // CBT SIMULATOR - Core Logic
        // ==========================================
        // CONFIGURATION
        // ==========================================
        
        // NTA Scheme
        const MARK_CORRECT = 4;
        const MARK_INCORRECT = -1;
        const MARK_UNATTEMPTED = 0;

        // ==========================================
        // QUESTION TEXT & OPTIONS DATABASE
        // Paste your actual questions and options below.
        // ==========================================
        const QUESTIONS_TEXT_BANK = {
            // --- MATHS (1 - 5) ---
            1: { text: " 10 + 15 = ?", options: ["20", "25", "30", "35"] },
            2: { text: " 50 - 20 = ?", options: ["20", "30", "40", "50"] },
            3: { text: " 8 + 7 = ?", options: ["13", "14", "15", "16"] },
            4: { text: " 100 - 45 = ?", options: ["55", "65", "45", "50"] },
            5: { text: " 12 + 18 = ?", options: ["20", "28", "30", "32"] },

            // --- ENGLISH (6 - 10) ---
            6: { text: " Antonym of 'Good':", options: ["Bad", "Great", "Nice", "Okay"] },
            7: { text: " Synonym of 'Fast':", options: ["Slow", "Quick", "Lazy", "Dull"] },
            8: { text: " Complete: 'An apple a day keeps the ___ away.'", options: ["Teacher", "Doctor", "Plumber", "Driver"] },
            9: { text: " Plural of 'Cat':", options: ["Cates", "Cat", "Cats", "Cati"] },
            10: { text: " Which of the following is a vowel?", options: ["B", "A", "T", "None"] },

            // --- GENERAL KNOWLEDGE (11 - 15) ---
            11: { text: " What is the capital of India?", options: ["Mumbai", "New Delhi", "Chennai", "Kolkata"] },
            12: { text: " How many days are in a week?", options: ["5", "6", "7", "8"] },
            13: { text: " The Sun rises in the:", options: ["East", "West", "North", "South"] },
            14: { text: "What is the National Animal of India?", options: ["Lion", "Elephant", "Tiger", "Bear"] },
            15: { text: " How many colors are in a rainbow?", options: ["5", "6", "7", "8"] },

            // --- REASONING (16 - 20) ---
            16: { text: " What comes next: 2, 4, 6, 8, __?", options: ["9", "10", "11", "12"] },
            17: { text: " Find the odd one out:", options: ["Apple", "Banana", "Carrot", "Grape"] },
            18: { text: " If A=1, B=2, C=3, what is D?", options: ["3", "4", "5", "6"] },
            19: { text: " Dog is to Bark as Cat is to:", options: ["Roar", "Meow", "Moo", "Chirp"] },
            20: { text: " What comes next: A, C, E, G, __?", options: ["H", "I", "J", "K"] },

            // --- BASIC SCIENCE (21 - 25) ---
            21: { text: " Pure water boils at:", options: ["50°C", "100°C", "150°C", "200°C"] },
            22: { text: " Humans primarily breathe in which gas for survival?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Helium"] },
            23: { text: " Which planet is closest to the Sun?", options: ["Venus", "Earth", "Mars", "Mercury"] },
            24: { text: " Leaves are green due to the presence of:", options: ["Soil", "Water", "Chlorophyll", "Sunlight"] },
            25: { text: " Ice is the solid form of:", options: ["Air", "Water", "Fire", "Earth"] }
        };

        // ==========================================
        // MOCK DATABASE & ANSWER KEYS
        // ==========================================
        const rawKeys = {
            Maths: `Q1. B, Q2. B, Q3. C, Q4. A, Q5. C`,
            English: `Q6. A, Q7. B, Q8. B, Q9. C, Q10. B`,
            GeneralKnowledge: `Q11. B, Q12. C, Q13. A, Q14. C, Q15. C`,
            Reasoning: `Q16. B, Q17. C, Q18. B, Q19. B, Q20. B`,
            BasicScience: `Q21. B, Q22. A, Q23. D, Q24. C, Q25. B`
        };

        function generateSectionQuestions(rawString, startIndex, subjectName) {
            const matches = [...rawString.matchAll(/Q\d+\.\s([ABCD])/g)];
            return matches.map((match, idx) => {
                const letter = match[1];
                const qNum = startIndex + idx;
                
                // Fetch text from the bank (which now has all 25)
                const questionData = QUESTIONS_TEXT_BANK[qNum];
                const questionText = questionData.text;
                const options = questionData.options;

                return {
                    globalIndex: qNum,
                    q: questionText,
                    options: options,
                    correctAnswer: {'A':0, 'B':1, 'C':2, 'D':3}[letter]
                };
            });
        }

        const EXAM_DATA = [
            {
                title: "Mathematics",
                shortName: "Maths",
                timeLimitMinutes: 5,
                questions: generateSectionQuestions(rawKeys.Maths, 1, "Maths")
            },
            {
                title: "English",
                shortName: "English",
                timeLimitMinutes: 5,
                questions: generateSectionQuestions(rawKeys.English, 6, "English")
            },
            {
                title: "General Knowledge",
                shortName: "GK",
                timeLimitMinutes: 5,
                questions: generateSectionQuestions(rawKeys.GeneralKnowledge, 11, "GK")
            },
            {
                title: "Reasoning",
                shortName: "Reasoning",
                timeLimitMinutes: 5,
                questions: generateSectionQuestions(rawKeys.Reasoning, 16, "Reasoning")
            },
            {
                title: "Basic Science",
                shortName: "Science",
                timeLimitMinutes: 5,
                questions: generateSectionQuestions(rawKeys.BasicScience, 21, "Science")
            }
        ];

        // ==========================================
        // STATE MANAGEMENT
        // ==========================================
        let currentSectionIndex = 0;
        let currentQuestionIndex = 0;
        let timerInterval = null;
        let remainingSeconds = 0;
        
        // Deep clone exam data to hold student state without mutating original template
        let studentState = EXAM_DATA.map(section => ({
            ...section,
            score: 0,
            questions: section.questions.map(q => ({
                ...q,
                visited: false,
                selectedOption: null,
                isReview: false
            }))
        }));

        // ==========================================
        // CORE FUNCTIONS
        // ==========================================

        function startTest() {
            document.getElementById('start-screen').classList.add('hidden');
            document.getElementById('exam-ui').classList.remove('hidden');
            document.getElementById('exam-ui').classList.add('flex');

            loadSection(0);
        }

        function loadSection(sectionIndex) {
            currentSectionIndex = sectionIndex;
            currentQuestionIndex = 0;
            const section = studentState[sectionIndex];
            
            // Set Timer
            clearInterval(timerInterval);
            // Convert mins to seconds
            remainingSeconds = section.timeLimitMinutes * 60; 
            updateTimerDisplay();
            timerInterval = setInterval(tickTimer, 1000);

            // Update Submit Button based on Section
            const submitBtn = document.getElementById('btn-submit-section');
            if (sectionIndex === studentState.length - 1) {
                submitBtn.innerHTML = 'Submit Test <i class="fas fa-flag-checkered ml-1"></i>';
                submitBtn.className = 'w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded shadow transition';
            } else {
                submitBtn.innerHTML = 'Submit Section <i class="fas fa-check-circle ml-1"></i>';
                submitBtn.className = 'w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded shadow transition';
            }

            // Update UI 
            document.getElementById('current-section-name-sidebar').innerText = section.shortName;
            renderSectionTabs();
            renderQuestionPalette();
            loadQuestion(0);
        }

        function renderSectionTabs() {
            const tabsContainer = document.getElementById('section-tabs');
            tabsContainer.innerHTML = '';
            
            studentState.forEach((sec, idx) => {
                const isActive = idx === currentSectionIndex;
                const isPast = idx < currentSectionIndex;
                
                let classes = "px-6 py-3 border-r border-gray-300 font-semibold truncate ";
                let icon = "";

                if (isActive) {
                    classes += "bg-white text-ntaBlue border-t-2 border-t-ntaBlue cursor-default";
                    icon = `<i class="fas fa-edit mr-2"></i>`;
                } else if (isPast) {
                    classes += "bg-gray-200 text-gray-500 cursor-not-allowed opacity-70";
                    icon = `<i class="fas fa-lock mr-2"></i>`;
                } else {
                    classes += "bg-blue-50 text-gray-500 cursor-not-allowed opacity-50";
                    icon = `<i class="fas fa-lock mr-2"></i>`;
                }

                tabsContainer.innerHTML += `
                    <div class="${classes}" title="${sec.title}">
                        ${icon} ${sec.title}
                    </div>
                `;
            });
        }

        function loadQuestion(qIndex) {
            currentQuestionIndex = qIndex;
            const section = studentState[currentSectionIndex];
            const qData = section.questions[qIndex];
            
            // Mark as visited if it wasn't
            if (!qData.visited) {
                qData.visited = true;
                updatePaletteAndStats(); // Reflect new 'visited' state (Red)
            }

            // Update UI text
            document.getElementById('q-number-title').innerText = `Question No. ${qData.globalIndex}`;
            document.getElementById('question-text').innerText = qData.q;
            
            // Render Options
            const optsContainer = document.getElementById('options-container');
            optsContainer.innerHTML = '';
            
            qData.options.forEach((opt, idx) => {
                const isChecked = qData.selectedOption === idx ? 'checked' : '';
                const optionLabel = ['A', 'B', 'C', 'D'][idx]; // Label (A, B, C, D)
                
                optsContainer.innerHTML += `
                    <label class="cbt-radio cursor-pointer block relative">
                        <input type="radio" name="cbt-option" class="peer hidden" value="${idx}" ${isChecked} onchange="selectOption(${idx})">
                        <div class="flex items-center gap-4 p-4 rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition">
                            <div class="w-6 h-6 rounded-full border-2 border-gray-400 flex shrink-0 items-center justify-center radio-dot transition-colors">
                                <div class="w-2.5 h-2.5 rounded-full bg-transparent peer-checked:bg-white transition-colors"></div>
                            </div>
                            <div class="font-bold text-gray-500 mr-2 shrink-0">${optionLabel}.</div>
                            <span class="text-gray-800 text-base break-words">${opt}</span>
                        </div>
                    </label>
                `;
            });

            // Update buttons
            document.getElementById('btn-prev').disabled = (qIndex === 0);
        }

        function selectOption(optIndex) {
            const qData = studentState[currentSectionIndex].questions[currentQuestionIndex];
            qData.selectedOption = optIndex;
            updatePaletteAndStats();
        }

        function clearResponse() {
            const qData = studentState[currentSectionIndex].questions[currentQuestionIndex];
            qData.selectedOption = null;
            
            // Uncheck radios in UI
            document.querySelectorAll('input[name="cbt-option"]').forEach(el => el.checked = false);
            updatePaletteAndStats();
        }

        function markForReview() {
            const qData = studentState[currentSectionIndex].questions[currentQuestionIndex];
            qData.isReview = !qData.isReview; // Toggle
            updatePaletteAndStats();
        }

        function nextQuestion() {
            const sectionLength = studentState[currentSectionIndex].questions.length;
            if (currentQuestionIndex < sectionLength - 1) {
                loadQuestion(currentQuestionIndex + 1);
            } else {
                // End of section reached, prompt submit
                confirmSectionSubmit();
            }
        }

        function prevQuestion() {
            if (currentQuestionIndex > 0) {
                loadQuestion(currentQuestionIndex - 1);
            }
        }

        function jumpToQuestion(qIndex) {
            loadQuestion(qIndex);
        }

        // ==========================================
        // PALETTE & STATS
        // ==========================================

        function getQuestionStatus(qData) {
            if (qData.isReview) return 'review';
            if (qData.selectedOption !== null) return 'attempted';
            if (qData.visited) return 'unattempted';
            return 'notVisited';
        }

        function updatePaletteAndStats() {
            renderQuestionPalette(); // Re-render palette
            
            // Calculate stats
            let cAns = 0, cNotAns = 0, cNotVis = 0, cRev = 0;
            const section = studentState[currentSectionIndex];
            
            section.questions.forEach(q => {
                const status = getQuestionStatus(q);
                if (status === 'attempted') cAns++;
                else if (status === 'unattempted') cNotAns++;
                else if (status === 'notVisited') cNotVis++;
                else if (status === 'review') cRev++;
            });

            document.getElementById('cnt-attempted').innerText = cAns;
            document.getElementById('cnt-unattempted').innerText = cNotAns;
            document.getElementById('cnt-notvisited').innerText = cNotVis;
            document.getElementById('cnt-review').innerText = cRev;
        }

        function renderQuestionPalette() {
            const palette = document.getElementById('question-palette');
            palette.innerHTML = '';
            
            const section = studentState[currentSectionIndex];
            
            section.questions.forEach((q, idx) => {
                const status = getQuestionStatus(q);
                let bgClass = "bg-notVisited text-gray-700"; // default
                
                if (status === 'attempted') bgClass = "bg-attempted text-white";
                else if (status === 'unattempted') bgClass = "bg-unattempted text-white";
                else if (status === 'review') bgClass = "bg-review text-white";

                const isCurrent = idx === currentQuestionIndex ? "ring-2 ring-offset-2 ring-blue-800" : "";

                palette.innerHTML += `
                    <button onclick="jumpToQuestion(${idx})" class="w-10 h-10 ${bgClass} ${isCurrent} rounded-md flex items-center justify-center font-bold shadow-sm transition transform hover:scale-105">
                        ${q.globalIndex}
                    </button>
                `;
            });
        }

        // ==========================================
        // TIMER LOGIC
        // ==========================================

        function tickTimer() {
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                autoSubmitSection();
                return;
            }
            remainingSeconds--;
            updateTimerDisplay();
        }

        function updateTimerDisplay() {
            const h = Math.floor(remainingSeconds / 3600).toString().padStart(2, '0');
            const m = Math.floor((remainingSeconds % 3600) / 60).toString().padStart(2, '0');
            const s = (remainingSeconds % 60).toString().padStart(2, '0');
            const display = document.getElementById('timer-display');
            display.innerText = `${h}:${m}:${s}`;
            
            if (remainingSeconds < 300) { // last 5 mins
                display.classList.remove('text-yellow-300');
                display.classList.add('text-red-500', 'animate-pulse');
            }
        }

        // ==========================================
        // SUBMISSION & WORKFLOW LOGIC
        // ==========================================

        function confirmSectionSubmit() {
            const isLast = currentSectionIndex === studentState.length - 1;
            document.getElementById('modal-title').innerText = isLast ? 'Submit Final Test?' : 'Submit Section?';
            document.getElementById('modal-desc').innerHTML = isLast 
                ? 'Are you sure you want to submit the final section and finish the test? <b class="text-red-600">You will not be able to return.</b>' 
                : 'Are you sure you want to submit this section? <b class="text-red-600">You will be locked out and cannot return to these questions.</b>';
            document.getElementById('btn-modal-submit').innerText = isLast ? 'Yes, Finish Test' : 'Yes, Submit';
            
            document.getElementById('confirm-modal').classList.remove('hidden');
        }

        function closeModal() {
            document.getElementById('confirm-modal').classList.add('hidden');
        }

        function autoSubmitSection() {
            closeModal();
            const isLast = currentSectionIndex === studentState.length - 1;
            const msg = isLast 
                ? "Time is up! Auto-submitting the final test." 
                : `Time is up for ${studentState[currentSectionIndex].title}! Auto-submitting section.`;
            showToast(msg);
            submitCurrentSection();
        }

        function showToast(message) {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            toast.className = 'bg-gray-800 text-white px-4 py-3 rounded shadow-lg transform transition-all duration-300 translate-y-0 opacity-100';
            toast.innerText = message;
            container.appendChild(toast);
            
            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        function submitCurrentSection() {
            closeModal();
            
            // 1. Calculate and store score for the current section
            evaluateSection(currentSectionIndex);

            // 2. Move to next section OR Finish
            if (currentSectionIndex < studentState.length - 1) {
                loadSection(currentSectionIndex + 1);
            } else {
                finishExam();
            }
        }

        function evaluateSection(secIdx) {
            const section = studentState[secIdx];
            let score = 0;
            let correct = 0;
            let wrong = 0;
            let unattempted = 0;

            section.questions.forEach(q => {
                // Note: Even if marked for review, if an option is selected, NTA considers it for evaluation.
                if (q.selectedOption === null) {
                    unattempted++;
                } else if (q.selectedOption === q.correctAnswer) {
                    score += MARK_CORRECT;
                    correct++;
                } else {
                    score += MARK_INCORRECT;
                    wrong++;
                }
            });

            section.stats = { correct, wrong, unattempted, score };
        }

        // ==========================================
        // FINAL RESULTS LOGIC
        // ==========================================

        function finishExam() {
            clearInterval(timerInterval);
            if(document.exitFullscreen) document.exitFullscreen();

            document.getElementById('exam-ui').classList.add('hidden');
            document.getElementById('exam-ui').classList.remove('flex');
            document.getElementById('results-ui').classList.remove('hidden');

            renderResultsDashboard();
        }

        function renderResultsDashboard() {
            let totalScore = 0;
            let maxTotalScore = 0;
            let totalCorrect = 0;
            let totalAttempted = 0;

            const container = document.getElementById('sectional-results');
            container.innerHTML = '';

            studentState.forEach(sec => {
                totalScore += sec.stats.score;
                const maxSecScore = sec.questions.length * MARK_CORRECT;
                maxTotalScore += maxSecScore;
                
                totalCorrect += sec.stats.correct;
                totalAttempted += (sec.stats.correct + sec.stats.wrong);

                // Build Section UI Row
                const accuracyPct = sec.stats.correct + sec.stats.wrong > 0 
                    ? Math.round((sec.stats.correct / (sec.stats.correct + sec.stats.wrong)) * 100) 
                    : 0;

                container.innerHTML += `
                    <div class="bg-white border border-gray-200 p-5 rounded-lg shadow-sm flex flex-col md:flex-row items-center gap-6">
                        <div class="flex-1 w-full">
                            <h4 class="font-bold text-gray-800 text-lg mb-1">${sec.title}</h4>
                            <div class="text-sm text-gray-500 mb-3">Score: <strong class="text-ntaBlue">${sec.stats.score}</strong> / ${maxSecScore}</div>
                            
                            <!-- Progress Bar -->
                            <div class="w-full bg-gray-200 rounded-full h-2.5 mb-1 flex overflow-hidden">
                                <div class="bg-green-500 h-2.5" style="width: ${(sec.stats.correct / sec.questions.length) * 100}%" title="Correct"></div>
                                <div class="bg-red-500 h-2.5" style="width: ${(sec.stats.wrong / sec.questions.length) * 100}%" title="Wrong"></div>
                                <div class="bg-gray-300 h-2.5" style="width: ${(sec.stats.unattempted / sec.questions.length) * 100}%" title="Unattempted"></div>
                            </div>
                            <div class="flex justify-between text-xs text-gray-500 mt-2">
                                <span class="flex items-center gap-1"><i class="fas fa-circle text-[10px] text-green-500"></i> ${sec.stats.correct} Correct</span>
                                <span class="flex items-center gap-1"><i class="fas fa-circle text-[10px] text-red-500"></i> ${sec.stats.wrong} Wrong</span>
                                <span class="flex items-center gap-1"><i class="fas fa-circle text-[10px] text-gray-300"></i> ${sec.stats.unattempted} Skip</span>
                            </div>
                        </div>
                        <div class="w-24 h-24 shrink-0 rounded-full border-4 border-gray-100 flex flex-col items-center justify-center relative">
                            <svg class="absolute inset-0 w-full h-full transform -rotate-90">
                                <circle cx="44" cy="44" r="40" stroke="#e5e7eb" stroke-width="8" fill="none" class="translate-x-1 translate-y-1"></circle>
                                <circle cx="44" cy="44" r="40" stroke="#005a9c" stroke-width="8" fill="none" stroke-dasharray="${2 * Math.PI * 40}" stroke-dashoffset="${2 * Math.PI * 40 * (1 - (sec.stats.score>0?sec.stats.score/maxSecScore:0))}" class="translate-x-1 translate-y-1 transition-all duration-1000"></circle>
                            </svg>
                            <span class="text-lg font-bold text-gray-800 z-10">${accuracyPct}%</span>
                            <span class="text-[10px] text-gray-500 z-10">Acc.</span>
                        </div>
                    </div>
                `;
            });

            const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
            const percentageScore = (totalScore / maxTotalScore) * 100;

            document.getElementById('res-total-score').innerText = totalScore;
            document.getElementById('res-max-score').innerText = maxTotalScore;
            document.getElementById('res-accuracy').innerText = overallAccuracy + '%';

            let remarks = "Needs Improvement";
            if (percentageScore >= 90) remarks = "Excellent! ✨";
            else if (percentageScore >= 75) remarks = "Very Good 🌟";
            else if (percentageScore >= 50) remarks = "Average 👍";
            
            document.getElementById('res-remarks').innerText = remarks;
        }

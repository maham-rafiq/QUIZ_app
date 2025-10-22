 const questions = [
      {
        q: "What does HTML stand for?",
        choices: ["HyperText Markup Language","HighText Machine Language","Hyperlink Markup Language","Home Tool Markup Language"],
        answer: 0,
        category: "HTML"
      },
      {
        q: "Which language is used for styling web pages?",
        choices: ["HTML","JQuery","CSS","XML"],
        answer: 2,
        category: "CSS"
      },
      {
        q: "Which keyword declares a block-scoped variable in JavaScript?",
        choices: ["var","let","const","def"],
        answer: 1,
        category: "JavaScript"
      },
      {
        q: "Which tag is used for main page heading?",
        choices: ["<head>","<h1>","<header>","<title>"],
        answer: 1,
        category: "HTML"
      },
      {
        q: "Which attribute specifies where to send the form-data on submission?",
        choices: ["action","method","target","name"],
        answer: 0,
        category: "Forms"
      }
    ];
    let current = 0;
    let selected = Array(questions.length).fill(null);
    let correctCount = 0;
    let score = 0;
    const PER_QUESTION = 30;
    let remaining = PER_QUESTION;
    let timerInterval = null;
    let timerEnabled = true;
    const qCountEl = document.getElementById('qCount');
    const qText = document.getElementById('qText');
    const qCategory = document.getElementById('qCategory');
    const optionsEl = document.getElementById('options');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const restartBtn = document.getElementById('restartBtn');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const feedback = document.getElementById('feedback');
    const timerText = document.getElementById('timerText');
    const progressInner = document.getElementById('progressInner');
    const sideProgress = document.getElementById('sideProgress');
    const scoreEl = document.getElementById('score');
    const correctCountEl = document.getElementById('correctCount');
    const toggleTimerBtn = document.getElementById('toggleTimerBtn');
    const reviewBtn = document.getElementById('reviewBtn');
    const reviewList = document.getElementById('reviewList');

    function init(){
      render();
      attachListeners();
      computeScore();
    }

    function attachListeners(){
      prevBtn.addEventListener('click', ()=>{ if(current>0){ current--; render(); }});
      nextBtn.addEventListener('click', ()=>{ if(current < questions.length-1){ current++; render(); }});
      submitBtn.addEventListener('click', submitQuiz);
      restartBtn.addEventListener('click', restartQuiz);
      shuffleBtn.addEventListener('click', ()=>{ shuffleQuestions(); render(); });
      toggleTimerBtn.addEventListener('click', ()=>{ timerEnabled = !timerEnabled; updateTimerUI(); if(timerEnabled) startTimer(); else stopTimer(); });
      reviewBtn.addEventListener('click', showAnswers);
      document.addEventListener('keydown', (e)=>{
        if(e.key === 'ArrowRight') { if(current < questions.length-1){ current++; render(); } }
        if(e.key === 'ArrowLeft') { if(current > 0){ current--; render(); } }
        if(e.key === 's' || e.key === 'S') submitQuiz();
      });
    }
    function render(){
      const item = questions[current];
      qCountEl.textContent = `Question ${current+1} / ${questions.length}`;
      qText.textContent = item.q;
      qCategory.textContent = `Category: ${item.category || 'General'}`;

      optionsEl.innerHTML = '';
      item.choices.forEach((choice, i)=>{
        const div = document.createElement('div');
        div.className = 'option';
        div.tabIndex = 0;
        div.innerHTML = `<span>${choice}</span><span class="pill">${String.fromCharCode(65+i)}</span>`;
        if(selected[current] === i) div.classList.add('selected');
        div.addEventListener('click', ()=> selectOption(i));
        div.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') selectOption(i); });
        optionsEl.appendChild(div);
      });

      updateProgress();
      renderReviewPills();
      updateButtons();
      startTimer();
    }

    function selectOption(i){
      selected[current] = i;
      const opts = optionsEl.querySelectorAll('.option');
      opts.forEach((o, idx)=> o.classList.toggle('selected', idx===i));
      computeScore();
      stopTimer(); // stop timer when user answers
    }

    function computeScore(){
      correctCount = 0;
      score = 0;
      selected.forEach((sel, idx)=>{
        if(sel === questions[idx].answer){ correctCount++; score += 10; }
      });
      scoreEl.textContent = score;
      correctCountEl.textContent = correctCount;
      sideProgress.style.width = `${Math.round((current/questions.length)*100)}%`;
    }

    function updateProgress(){
      const pct = Math.round((current / questions.length) * 100);
      progressInner.style.width = `${100 - pct}%`; 
      sideProgress.style.width = `${Math.round((current / questions.length)*100)}%`;
      qCountEl.textContent = `Question ${current+1} / ${questions.length}`;
    }

    function updateButtons(){
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === questions.length - 1;
    }
    function startTimer(){
      stopTimer();
      if(!timerEnabled || PER_QUESTION <= 0){ timerText.textContent = '--:--'; progressInner.style.width='0%'; return; }

      remaining = PER_QUESTION;
      updateTimerUI();
      progressInner.style.width = '100%';
      timerInterval = setInterval(()=>{
        remaining--;
        if(remaining < 0) remaining = 0;
        updateTimerUI();
        // progress width: percentage of remaining time
        progressInner.style.width = `${(remaining / PER_QUESTION) * 100}%`;

        // optional color change as time runs out
        if(remaining <= Math.floor(PER_QUESTION * 0.25)){
          progressInner.style.background = 'linear-gradient(90deg,#fb923c,#ef4444)'; // orange -> red
        } else if(remaining <= Math.floor(PER_QUESTION * 0.6)){
          progressInner.style.background = 'linear-gradient(90deg,#f59e0b,#fb923c)'; // yellow -> orange
        } else {
          progressInner.style.background = 'linear-gradient(90deg,#7c5cff,#00d4ff)'; // normal
        }

        if(remaining <= 0){
          clearInterval(timerInterval);
          autoNextOnTimeout();
        }
      }, 1000);
    }

    function resetTimer(){
      stopTimer();
      startTimer();
    }

    function stopTimer(){ if(timerInterval){ clearInterval(timerInterval); timerInterval = null; } }

    function updateTimerUI(){
      if(!timerEnabled){ timerText.textContent = 'Timer: OFF'; return; }
      const mm = String(Math.floor(remaining / 60)).padStart(2,'0');
      const ss = String(remaining % 60).padStart(2,'0');
      timerText.textContent = `Time Left: ${mm}:${ss}`;
    }

    function autoNextOnTimeout(){
      if(current < questions.length - 1){
        current++;
        render();
      } else {
        submitQuiz();
      }
    }
    function submitQuiz(){
      computeScore();
      stopTimer();
      feedback.innerHTML = `
        <div style="padding:10px;border-radius:8px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.03)">
          <div style="font-weight:800;font-size:16px;margin-bottom:8px">Result</div>
          <div style="margin-bottom:6px">Total Score: <strong>${score}</strong></div>
          <div>Correct: <strong>${correctCount}</strong> / ${questions.length}</div>
          <div style="margin-top:10px;display:flex;gap:8px">
            <button class="btn-ghost" id="closeFeedback">Close</button>
            <button class="btn-primary" id="openReview">Show Answers</button>
          </div>
        </div>`;
      document.getElementById('closeFeedback').addEventListener('click', ()=> feedback.innerHTML = '');
      document.getElementById('openReview').addEventListener('click', showAnswers);
      timerText.textContent = 'Quiz Finished';
    }

    function showAnswers(){
      let html = '<div style="display:flex;flex-direction:column;gap:10px">';
      questions.forEach((q, idx)=>{
        const yourIndex = selected[idx];
        const your = yourIndex != null ? q.choices[yourIndex] : '<em>No answer</em>';
        const correct = q.choices[q.answer];
        const ok = yourIndex === q.answer;
        html += `<div style="padding:10px;border-radius:8px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.03)">
                  <div style="font-weight:700;margin-bottom:6px">Q${idx+1}: ${q.q}</div>
                  <div>Your answer: <strong style="color:${ok? '#22c55e' : '#ef4444'}">${your}</strong></div>
                  <div>Correct answer: <strong>${correct}</strong></div>
                </div>`;
      });
      html += '</div>';
      feedback.innerHTML = html;
    }

    function restartQuiz(){
      selected = Array(questions.length).fill(null);
      current = 0;
      computeScore();
      feedback.innerHTML = '';
      render();
    }

    function shuffleQuestions(){
      for(let i = questions.length - 1; i>0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
      selected = Array(questions.length).fill(null);
      current = 0;
      computeScore();
    }

    function renderReviewPills(){
      reviewList.innerHTML = '';
      for(let i=0;i<questions.length;i++){
        const btn = document.createElement('button');
        btn.className = 'pill';
        btn.textContent = i+1;
        btn.addEventListener('click', ()=>{ current = i; render(); });
        if(selected[i] != null) btn.style.borderColor = 'rgba(124,92,255,0.9)';
        reviewList.appendChild(btn);
      }
    }
    init();

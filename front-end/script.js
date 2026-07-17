// ================= CONFIG =================
const WEBHOOK_URL = "http://localhost:5678/webhook/medical-assistance";
const VALID_USER = { username: "Ali", password: "1234" };

// ================= LOGIN PAGE =================
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorBox = document.getElementById('error');

    if (password.length < 4) {
      errorBox.textContent = "❌ Password must be at least 4 digits";
      return;
    }
    if (!/^\d+$/.test(password)) {
      errorBox.textContent = "❌ Password must contain only numbers";
      return;
    }

    if (username === VALID_USER.username && password === VALID_USER.password) {
      localStorage.setItem('loggedInUser', username);
      window.location.href = 'chat.html';
    } else {
      errorBox.textContent = "❌ Invalid username or password";
    }
  });
}

// ================= CHAT PAGE =================
if (document.getElementById('submitBtn')) {
  // Auth check
  const user = localStorage.getItem('loggedInUser');
  if (!user) {
    window.location.href = 'login.html';
  } else {
    document.getElementById('welcomeUser').textContent = user;
  }

  let mediaRecorder, audioChunks = [], voiceBlob = null, pdfFile = null;

  // ========== NAVIGATION ==========
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;

      // Update active nav
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      // Show correct page
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById('page-' + page).classList.add('active');

      // Refresh lists
      if (page === 'history') loadHistory();
      if (page === 'reports') loadReports();
    });
  });

  // ========== PDF UPLOAD ==========
  document.getElementById('pdfFile').addEventListener('change', (e) => {
    pdfFile = e.target.files[0];
    document.getElementById('pdfName').textContent = pdfFile ? "✅ " + pdfFile.name : "";
    checkReady();
  });

  // ========== MIC RECORDING ==========
  const micBtn = document.getElementById('micBtn');
  const micText = document.getElementById('micText');
  const waveform = document.getElementById('waveform');

  micBtn.addEventListener('click', async () => {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];
        mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
        mediaRecorder.onstop = () => {
          voiceBlob = new Blob(audioChunks, { type: 'audio/mp3' });
          document.getElementById('voiceStatus').textContent = "✅ Voice recorded";
          checkReady();
        };
        mediaRecorder.start();
        micText.textContent = "Stop Recording";
        micBtn.classList.add('recording');
        waveform.classList.add('active');
      } catch (err) {
        alert("Microphone permission denied!");
      }
    } else {
      mediaRecorder.stop();
      micText.textContent = "Record Again";
      micBtn.classList.remove('recording');
      waveform.classList.remove('active');
    }
  });

  function checkReady() {
    document.getElementById('submitBtn').disabled = !(pdfFile && voiceBlob);
  }

  // ========== SUBMIT ==========
  document.getElementById('submitBtn').addEventListener('click', async () => {
    document.getElementById('loader').classList.add('active');
    document.getElementById('result').classList.remove('active');
    document.getElementById('submitBtn').disabled = true;

    const formData = new FormData();
    formData.append('report', pdfFile);
    formData.append('voice', voiceBlob, 'voice.mp3');

    try {
      const res = await fetch(WEBHOOK_URL, { method: 'POST', body: formData });
      const audioBlob = await res.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      document.getElementById('audioPlayer').src = audioUrl;
      document.getElementById('result').classList.add('active');

      // Save to history & reports
      saveToReports(pdfFile.name);
      saveToHistory(pdfFile.name);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      document.getElementById('loader').classList.remove('active');
      document.getElementById('submitBtn').disabled = false;
    }
  });

  // ========== HISTORY & REPORTS LOGIC ==========
  function saveToReports(fileName) {
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports.unshift({
      id: Date.now(),
      name: fileName,
      date: new Date().toLocaleString()
    });
    localStorage.setItem('reports', JSON.stringify(reports.slice(0, 50)));
  }

  function saveToHistory(fileName) {
    const history = JSON.parse(localStorage.getItem('history') || '[]');
    history.unshift({
      id: Date.now(),
      report: fileName,
      question: "Voice question asked",
      date: new Date().toLocaleString()
    });
    localStorage.setItem('history', JSON.stringify(history.slice(0, 50)));
  }

  function loadReports() {
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    const container = document.getElementById('reportsList');

    if (reports.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <p>No reports yet. Upload one from the Analyze tab!</p>
        </div>`;
      return;
    }

    container.innerHTML = reports.map(r => `
      <div class="list-item">
        <div class="list-icon">📄</div>
        <div class="list-content">
          <div class="list-title">${r.name}</div>
          <div class="list-meta">📅 ${r.date}</div>
          <div class="list-actions">
            <button class="btn-delete" onclick="deleteReport(${r.id})">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function loadHistory() {
    const history = JSON.parse(localStorage.getItem('history') || '[]');
    const container = document.getElementById('historyList');

    if (history.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">💬</div>
          <p>No history yet. Ask a question to get started!</p>
        </div>`;
      return;
    }

    container.innerHTML = history.map(h => `
      <div class="list-item">
        <div class="list-icon">💬</div>
        <div class="list-content">
          <div class="list-title">📄 ${h.report}</div>
          <div class="list-meta">📅 ${h.date}</div>
          <div class="list-question">❓ ${h.question}</div>
          <div class="list-actions">
            <button class="btn-delete" onclick="deleteHistory(${h.id})">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Make delete functions globally accessible
  window.deleteReport = function(id) {
    let reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports = reports.filter(r => r.id !== id);
    localStorage.setItem('reports', JSON.stringify(reports));
    loadReports();
  };

  window.deleteHistory = function(id) {
    let history = JSON.parse(localStorage.getItem('history') || '[]');
    history = history.filter(h => h.id !== id);
    localStorage.setItem('history', JSON.stringify(history));
    loadHistory();
  };
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem('loggedInUser');
  window.location.href = 'login.html';
}
const STORAGE_KEYS = {
  candidates: "ovs_candidates",
  voteStack: "ovs_vote_stack",
  voterQueue: "ovs_voter_queue",
  currentUser: "ovs_current_user",
  votedUsers: "ovs_voted_users",
  votedFlag: "voted"
};

const defaultCandidates = [
  { name: "Candidate 1", votes: 0, image: "images/c1.jpg" },
  { name: "Candidate 2", votes: 0, image: "images/c2.jpg" },
  { name: "Candidate 3", votes: 0, image: "images/c3.jpg" }
];

let chartInstance = null;

function getData(key, fallback) {
  const value = localStorage.getItem(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function initializeStore() {
  const existingCandidates = getData(STORAGE_KEYS.candidates, null);
  if (!existingCandidates || !Array.isArray(existingCandidates) || existingCandidates.length !== 3) {
    setData(STORAGE_KEYS.candidates, defaultCandidates);
  }

  if (!localStorage.getItem(STORAGE_KEYS.voteStack)) {
    setData(STORAGE_KEYS.voteStack, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.voterQueue)) {
    setData(STORAGE_KEYS.voterQueue, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.votedUsers)) {
    setData(STORAGE_KEYS.votedUsers, {});
  }
}

function setImageFallbacks() {
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%230f172a'/%3E%3Cstop offset='1' stop-color='%231e40af'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23g)' width='500' height='300'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='28' text-anchor='middle' dy='.3em'%3EImage%3C/text%3E%3C/svg%3E";
    }, { once: true });
  });
}

function loginUser(event) {
  event.preventDefault();
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || name.length < 2) {
    alert("Please enter a valid name.");
    return;
  }

  if (!emailRegex.test(email)) {
    alert("Please enter a valid email.");
    return;
  }

  const voterQueue = getData(STORAGE_KEYS.voterQueue, []);
  voterQueue.push(name);
  setData(STORAGE_KEYS.voterQueue, voterQueue);

  setData(STORAGE_KEYS.currentUser, { name, email });
  localStorage.setItem(STORAGE_KEYS.votedFlag, "false");
  window.location.href = "vote.html";
}

function voteCandidate(index) {
  const user = getData(STORAGE_KEYS.currentUser, null);
  if (!user || !user.email) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  const votedUsers = getData(STORAGE_KEYS.votedUsers, {});
  if (votedUsers[user.email]) {
    localStorage.setItem(STORAGE_KEYS.votedFlag, "true");
    alert("You already voted.");
    return;
  }

  const candidates = getData(STORAGE_KEYS.candidates, defaultCandidates);
  candidates[index].votes += 1;
  setData(STORAGE_KEYS.candidates, candidates);

  const voteStack = getData(STORAGE_KEYS.voteStack, []);
  voteStack.push(candidates[index].name);
  setData(STORAGE_KEYS.voteStack, voteStack);

  votedUsers[user.email] = true;
  setData(STORAGE_KEYS.votedUsers, votedUsers);
  localStorage.setItem(STORAGE_KEYS.votedFlag, "true");

  const card = document.querySelector(`[data-index='${index}']`);
  if (card) card.classList.add("voted");

  alert(`Vote cast successfully for ${candidates[index].name}.`);
}

function renderCandidates() {
  const grid = document.getElementById("candidateGrid");
  if (!grid) return;

  const user = getData(STORAGE_KEYS.currentUser, null);
  if (!user) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  const votedUsers = getData(STORAGE_KEYS.votedUsers, {});
  const hasVoted = Boolean(votedUsers[user.email]);
  localStorage.setItem(STORAGE_KEYS.votedFlag, hasVoted ? "true" : "false");

  const welcomeText = document.getElementById("welcomeText");
  if (welcomeText) {
    welcomeText.textContent = hasVoted
      ? `${user.name}, you already submitted your vote.`
      : `${user.name}, select one candidate to cast your vote.`;
  }

  const candidates = getData(STORAGE_KEYS.candidates, defaultCandidates);
  grid.innerHTML = candidates
    .map(
      (candidate, index) => `
      <article class="candidate-card glass" data-index="${index}">
        <img src="${candidate.image}" alt="${candidate.name}" class="candidate-img" />
        <h3>${candidate.name}</h3>
        <button class="btn btn-primary" ${hasVoted ? "disabled" : ""} onclick="voteCandidate(${index})">
          ${hasVoted ? "Voted" : "Vote"}
        </button>
      </article>
    `
    )
    .join("");

  setImageFallbacks();
}

function updateResults() {
  const list = document.getElementById("resultsList");
  if (!list) return;

  const candidates = getData(STORAGE_KEYS.candidates, defaultCandidates);
  const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);

  list.innerHTML = candidates
    .map((candidate) => {
      const percentage = totalVotes ? ((candidate.votes / totalVotes) * 100).toFixed(1) : "0.0";
      return `
      <div class="result-item">
        <strong>${candidate.name}</strong>
        <span>${candidate.votes} vote(s) - ${percentage}%</span>
      </div>`;
    })
    .join("");
}

function showChart() {
  const canvas = document.getElementById("resultsChart");
  if (!canvas || typeof Chart === "undefined") return;

  const candidates = getData(STORAGE_KEYS.candidates, defaultCandidates);

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels: candidates.map((candidate) => candidate.name),
      datasets: [
        {
          label: "Votes",
          data: candidates.map((candidate) => candidate.votes),
          backgroundColor: [
            "rgba(56, 189, 248, 0.75)",
            "rgba(34, 211, 238, 0.75)",
            "rgba(14, 165, 233, 0.75)"
          ],
          borderColor: ["#38bdf8", "#22d3ee", "#0ea5e9"],
          borderWidth: 1,
          borderRadius: 10
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#e2e8f0" } }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: "#e2e8f0", precision: 0 }
        },
        x: {
          ticks: { color: "#e2e8f0" }
        }
      }
    }
  });
}

function routePage() {
  const page = document.body.dataset.page;

  if (page === "login") {
    const form = document.getElementById("loginForm");
    if (form) form.addEventListener("submit", loginUser);
  }

  if (page === "vote") {
    renderCandidates();
  }

  if (page === "results") {
    updateResults();
    showChart();
  }

  setImageFallbacks();
}

document.addEventListener("DOMContentLoaded", () => {
  initializeStore();
  routePage();
});

window.loginUser = loginUser;
window.voteCandidate = voteCandidate;
window.updateResults = updateResults;
window.showChart = showChart;

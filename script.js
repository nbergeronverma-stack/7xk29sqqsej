'use strict';

/* Content recovered from the supplied birthday HTML. The wording is preserved. */
const CATEGORIES = [
  { title: 'words describing Nysha', color: 'yellow', words: ['600 pounds', 'retard', 'narcissist', 'nerd'] },
  { title: 'Things you are incapable of doing', color: 'green', words: ['Cycling', 'relationships', 'my movies', 'accepting ur wrong'] },
  { title: 'Your best friend (like obviously)', color: 'blue', words: ['Nalin', 'hillarious', 'selfless', 'chill guy'] },
  { title: 'you j duuuummmbb dawg', color: 'purple', words: ['veggie nuggets', 'Mr. Brightside', 'HuDDDDie', 'zohan'] }
];

const MESSAGE = `First of all, lemme just preface this with the fact that ur the biggest, most narcissistic bitch I've ever met in my life. Plus, ur a complete chut who is one of the most idiotic and retarded fucks I know. Secondly, SYBAU AND GET UR EGO IN CHECK. I'm taking a MAAASSSIVE hit to mine by saying this, so u shud be grateful.

Plus, just so uk, everyone else might think ur 18 or an adult or whatever, but as long as uk that's not true, u have the maturity of a two-year-old mongoose. 

Ur genuinely the best friend I've ever had (apart from Tapu, ofc, he's j too cute ofc). And contrary to what u might think🧐 I rly do think ur a great frnd, ur the one person i trust enough to tell almost anything to, even when I barely talk about shit with anyone. And thank you so much for being the one person who's been there for me and who ik I can count on. I could  never get bored of hanging out with or talking to u (mostly cuz ur rly bullyable ofc). Most of all though ur the only person I can truly be myself around and dont need energy to talk to which I appreciate the most. 

Thank u for being an amazing friend and ur genuinely one of the only people I know i will be close to no matter what. ly dawg now go fuck urself cuz I'm being too nice and ur bitch ass needs to get ur ego in check.

HAPPY BIRTHDAY FUCKING DADI JI🎉🎉❤️🖕!!

ALSO I DONT FUCKING HATE HUNGR GAMES, IVE WATCEHD ALL OF THEM AND I ACC THINK THEYRE FOOD NOW U BETTER WATCH ANDOR.`;

const ASSETS = {
  photos: Array.from({ length: 18 }, (_, index) => `assets/archive-${String(index + 1).padStart(2, '0')}.webp`),
  video: 'assets/archive-video.mp4',
  hero: 'assets/birthday-reveal.webp',
  spotify: 'https://open.spotify.com/playlist/7saGJ89qkoKsNp3ciU0Blh?si=454119b9ed1d4930&pt=634e83da426d268c5662b71e51450761',
  youtube: 'https://youtu.be/DPQQlDiD5dQ?si=nS7S3tAg41dQreaD&t=92',
  youtubeId: 'DPQQlDiD5dQ',
  youtubeStart: 92,
  finalLine: 'HAPPY 18TH NYSHO!'
};

const $ = (id) => document.getElementById(id);
const views = ['wordleView', 'wordleWinView', 'connectionsView', 'messageRevealView', 'spotifyView', 'youtubeView', 'finalView'];
let activeView = 'wordleView';

function showView(id) {
  const current = $(activeView);
  const next = $(id);
  if (!next || activeView === id) return;
  if (current) {
    current.classList.remove('is-active');
    current.hidden = true;
  }
  next.hidden = false;
  next.classList.remove('is-active');
  void next.offsetWidth;
  next.classList.add('is-active');
  activeView = id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* WORDLE — five-letter target, BITCH. */
const WORD = 'BITCH';
const wordle = { row: 0, guesses: Array(6).fill(''), finished: false };
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ENTERZXCVBNM'];

function buildWordle() {
  const board = $('wordleBoard');
  board.replaceChildren();
  for (let r = 0; r < 6; r += 1) {
    const row = document.createElement('div');
    row.className = 'wordle-row';
    for (let c = 0; c < 5; c += 1) {
      const cell = document.createElement('div');
      cell.className = 'letter-cell';
      cell.id = `wordle-${r}-${c}`;
      row.appendChild(cell);
    }
    board.appendChild(row);
  }

  const keyboard = $('wordleKeyboard');
  keyboard.replaceChildren();
  KEY_ROWS.forEach((letters) => {
    const row = document.createElement('div');
    row.className = 'key-row';
    const keys = letters === 'ENTERZXCVBNM' ? ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'] : [...letters];
    keys.forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `key${value === 'ENTER' || value === '⌫' ? ' wide' : ''}`;
      button.textContent = value;
      button.dataset.key = value;
      button.addEventListener('click', () => handleWordleKey(value));
      row.appendChild(button);
    });
    keyboard.appendChild(row);
  });
  $('wordleStatus').textContent = '';
}

function paintWordleRow() {
  const guess = wordle.guesses[wordle.row] || '';
  for (let c = 0; c < 5; c += 1) {
    const cell = $(`wordle-${wordle.row}-${c}`);
    cell.textContent = guess[c] || '';
    cell.classList.toggle('filled', Boolean(guess[c]));
  }
}

function getWordStatuses(guess) {
  const result = Array(5).fill('absent');
  const remaining = [...WORD];
  for (let i = 0; i < 5; i += 1) {
    if (guess[i] === WORD[i]) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    if (result[i] !== 'correct') {
      const match = remaining.indexOf(guess[i]);
      if (match !== -1) {
        result[i] = 'present';
        remaining[match] = null;
      }
    }
  }
  return result;
}

function updateKey(letter, status) {
  const button = [...document.querySelectorAll('.key')].find((key) => key.dataset.key === letter);
  if (!button) return;
  const rank = { absent: 1, present: 2, correct: 3 };
  const previous = ['correct', 'present', 'absent'].find((name) => button.classList.contains(name));
  if (!previous || rank[status] > rank[previous]) {
    button.classList.remove('correct', 'present', 'absent');
    button.classList.add(status);
  }
}

function handleWordleKey(key) {
  if (wordle.finished) return;
  if (key === 'ENTER') {
    submitWordle();
    return;
  }
  if (key === '⌫') {
    wordle.guesses[wordle.row] = wordle.guesses[wordle.row].slice(0, -1);
    paintWordleRow();
    return;
  }
  if (/^[A-Z]$/.test(key) && wordle.guesses[wordle.row].length < 5) {
    wordle.guesses[wordle.row] += key;
    paintWordleRow();
  }
}

function submitWordle() {
  const guess = wordle.guesses[wordle.row];
  if (guess.length !== 5 || wordle.finished) return;
  const statuses = getWordStatuses(guess);
  for (let c = 0; c < 5; c += 1) {
    const cell = $(`wordle-${wordle.row}-${c}`);
    cell.classList.remove('filled');
    cell.classList.add(statuses[c]);
    updateKey(guess[c], statuses[c]);
  }
  if (guess === WORD) {
    wordle.finished = true;
    window.setTimeout(showWordleWin, 500);
    return;
  }
  wordle.row += 1;
  if (wordle.row >= 6) {
    wordle.finished = true;
    window.setTimeout(() => {
      $('wordleStatus').textContent = `BITCH`;
      showWordleWin();
    }, 650);
  }
}

document.addEventListener('keydown', (event) => {
  if (activeView !== 'wordleView' || wordle.finished) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    handleWordleKey('ENTER');
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    handleWordleKey('⌫');
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    handleWordleKey(event.key.toUpperCase());
  }
});

function showWordleWin() {
  showView('wordleWinView');
  launchConfetti(120);
}
$('wordleContinue').addEventListener('click', () => {
  startConnections();
  showView('connectionsView');
});
buildWordle();

/* CONNECTIONS — preserves the supplied four groups and tile wording. */
const connections = { tiles: [], selected: [], solved: [], mistakes: 0, finished: false };

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function startConnections() {
  connections.tiles = shuffle(CATEGORIES.flatMap((category, categoryIndex) => category.words.map((word) => ({ word, category: categoryIndex }))));
  connections.selected = [];
  connections.solved = [];
  connections.mistakes = 0;
  connections.finished = false;
  $('connectionsEnd').hidden = true;
  $('gameOver').hidden = true;
  $('submitButton').hidden = false;
  $('shuffleButton').disabled = false;
  $('deselectButton').disabled = false;
  renderConnections();
}

function renderConnections() {
  const solved = $('solvedGroups');
  solved.replaceChildren();
  connections.solved.forEach((index) => {
    const category = CATEGORIES[index];
    const group = document.createElement('div');
    group.className = `solved-group ${category.color}`;
    const title = document.createElement('strong');
    title.textContent = category.title;
    const words = document.createElement('span');
    words.textContent = category.words.join(' · ');
    group.append(title, words);
    solved.appendChild(group);
  });

  const grid = $('connectionsGrid');
  grid.replaceChildren();
  connections.tiles.forEach((tile) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `connection-tile${connections.selected.includes(tile.word) ? ' selected' : ''}`;
    button.textContent = tile.word;
    button.setAttribute('aria-pressed', String(connections.selected.includes(tile.word)));
    button.disabled = connections.finished;
    button.addEventListener('click', () => {
      if (connections.finished) return;
      if (connections.selected.includes(tile.word)) {
        connections.selected = connections.selected.filter((word) => word !== tile.word);
      } else if (connections.selected.length < 4) {
        connections.selected.push(tile.word);
      }
      renderConnections();
    });
    grid.appendChild(button);
  });

  $('submitButton').disabled = connections.selected.length !== 4 || connections.finished;
  const dots = $('mistakeDots');
  dots.replaceChildren();
  for (let i = 0; i < 4; i += 1) {
    const dot = document.createElement('span');
    dot.className = `mistake-dot${i < connections.mistakes ? ' used' : ''}`;
    dots.appendChild(dot);
  }

  if (connections.solved.length === 4) {
    connections.finished = true;
    $('submitButton').hidden = true;
    $('shuffleButton').disabled = true;
    $('deselectButton').disabled = true;
    $('connectionsEnd').hidden = false;
  }
}

function submitConnections() {
  if (connections.selected.length !== 4 || connections.finished) return;
  const chosen = connections.tiles.filter((tile) => connections.selected.includes(tile.word));
  const groupIndex = chosen[0].category;
  if (chosen.every((tile) => tile.category === groupIndex)) {
    connections.solved.push(groupIndex);
    connections.tiles = connections.tiles.filter((tile) => !connections.selected.includes(tile.word));
    connections.selected = [];
  } else {
    connections.mistakes += 1;
    connections.selected = [];
  }
  if (connections.mistakes >= 4 && connections.solved.length < 4) {
    connections.finished = true;
    $('submitButton').hidden = true;
    $('shuffleButton').disabled = true;
    $('deselectButton').disabled = true;
    $('gameOver').hidden = false;
  }
  renderConnections();
}

$('shuffleButton').addEventListener('click', () => {
  if (!connections.finished) {
    connections.tiles = shuffle(connections.tiles);
    renderConnections();
  }
});
$('deselectButton').addEventListener('click', () => {
  if (!connections.finished) {
    connections.selected = [];
    renderConnections();
  }
});
$('submitButton').addEventListener('click', submitConnections);
$('retryConnections').addEventListener('click', startConnections);
$('connectionsContinue').addEventListener('click', async () => {
  $('connectionsContinue').disabled = true;
  await prepareMessageReveal();
  showView('messageRevealView');
  $('connectionsContinue').disabled = false;
});

/* PHOTO CURTAIN — full-screen stacked photographs and a short video excerpt. */
async function prepareMessageReveal() {
  $('messageCopy').textContent = MESSAGE;
  $('messageNextWrap').hidden = true;
  $('messageStage').classList.remove('revealed');

  const curtain = $('photoCurtain');
  curtain.hidden = true;
  curtain.classList.remove('is-clearing');
  curtain.replaceChildren();

  const photoItems = ASSETS.photos.map((src) => ({ type: 'image', src }));
  const items = [
    ...photoItems.slice(0, 7),
    { type: 'video', src: ASSETS.video },
    ...photoItems.slice(7)
  ];

  // Pre-decode every still before building the stack, so a fast tap never outruns image loading.
  const prepared = await Promise.all(items.map(async (item) => {
    if (item.type === 'video') return item;
    const preload = new Image();
    preload.src = item.src;
    try {
      if (preload.decode) await preload.decode();
      else await new Promise((resolve, reject) => {
        preload.onload = resolve;
        preload.onerror = reject;
      });
    } catch (error) {
      console.error('Could not load photo:', item.src, error);
    }
    return item;
  }));

  let remaining = prepared.length;
  const tilts = [-1.1, .8, -.5, 1.2, -.7, .6, -1.3, .4, .9, -.8];
  curtain.hidden = false;

  prepared.forEach((item, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'photo-cover';
    card.setAttribute('aria-label', item.type === 'video' ? 'Dismiss video clip' : `Dismiss photograph ${index + 1}`);
    card.style.zIndex = String(index + 1);
    card.style.setProperty('--stack-x', `${(index % 3) * 3}px`);
    card.style.setProperty('--stack-y', `${(index % 4) * 3}px`);
    card.style.setProperty('--tilt', `${tilts[index % tilts.length]}deg`);

    if (item.type === 'video') {
      const video = document.createElement('video');
      video.src = item.src;
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.className = 'stack-video';
      card.appendChild(video);
      video.play().catch(() => {});
    } else {
      const image = document.createElement('img');
      image.src = item.src;
      image.alt = '';
      image.draggable = false;
      image.decoding = 'sync';
      image.loading = 'eager';
      card.appendChild(image);
    }

    card.addEventListener('click', () => {
      if (card.classList.contains('is-flying')) return;
      const x = Math.round((Math.random() - .5) * Math.max(window.innerWidth, 700) * 1.8);
      const y = Math.round((Math.random() < .5 ? -1 : 1) * (window.innerHeight + 420));
      const rotation = Math.round((Math.random() - .5) * 110);
      card.style.setProperty('--fly-x', `${x}px`);
      card.style.setProperty('--fly-y', `${y}px`);
      card.style.setProperty('--fly-r', `${rotation}deg`);
      card.classList.add('is-flying');
      card.disabled = true;
      remaining -= 1;
      window.setTimeout(() => {
        card.remove();
        if (remaining === 0) finishPhotoReveal();
      }, 840);
    });
    curtain.appendChild(card);
  });
}

function finishPhotoReveal() {
  $('photoCurtain').classList.add('is-clearing');
  $('messageStage').classList.add('revealed');
  window.setTimeout(() => {
    $('photoCurtain').hidden = true;
    $('messageNextWrap').hidden = false;
  }, 760);
}

$('messageContinue').addEventListener('click', () => showView('spotifyView'));

let surprisePlayer = null;
let surpriseVideoStarted = false;
let youtubeApiReady = Boolean(window.YT && window.YT.Player);

window.onYouTubeIframeAPIReady = () => {
  youtubeApiReady = true;
};

function startSurpriseVideo() {
  showView('youtubeView');
  $('youtubeContinue').hidden = true;
  $('playFallback').hidden = true;
  $('youtubePlayer').replaceChildren();
  surpriseVideoStarted = false;

  const mountPlayer = () => {
    if (!window.YT || !window.YT.Player) return;
    surprisePlayer = new YT.Player('youtubePlayer', {
      width: '100%',
      height: '100%',
      videoId: ASSETS.youtubeId,
      playerVars: {
        autoplay: 1,
        start: ASSETS.youtubeStart,
        playsinline: 1,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        iv_load_policy: 3,
        enablejsapi: 1,
        origin: window.location.origin
      },
      events: {
        onReady: (event) => {
          // The navigation click is the user's gesture; immediately request playback with sound.
          event.target.unMute();
          event.target.playVideo();
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            revealSurpriseVideo();
          }
        },
        onError: () => {
          $('playFallback').hidden = false;
        }
      }
    });
  };

  // The API is loaded in the page head while she completes the earlier screens.
  if (window.YT && window.YT.Player) {
    mountPlayer();
  } else {
    window.onYouTubeIframeAPIReady = () => {
      youtubeApiReady = true;
      mountPlayer();
    };
    // A completely blank fallback until the player API is available.
    window.setTimeout(() => {
      if (!surpriseVideoStarted && !window.YT?.Player) $('playFallback').hidden = false;
    }, 5000);
  }

  // Autoplay policies differ across mobile browsers. A plain play icon appears only
  // when autoplay has not begun; it reveals no thumbnail or video title.
  window.setTimeout(() => {
    if (!surpriseVideoStarted) $('playFallback').hidden = false;
  }, 4200);
}

function revealSurpriseVideo() {
  surpriseVideoStarted = true;
  $('youtubePlayer').classList.add('is-playing');
  $('playFallback').hidden = true;
  $('youtubeContinue').hidden = false;
}

$('spotifyContinue').addEventListener('click', startSurpriseVideo);
$('playFallback').addEventListener('click', () => {
  if (surprisePlayer) {
    surprisePlayer.unMute();
    surprisePlayer.playVideo();
  }
});
$('youtubeContinue').addEventListener('click', () => {
  if (surprisePlayer && typeof surprisePlayer.stopVideo === 'function') {
    surprisePlayer.stopVideo();
  }
  showView('finalView');
  launchConfetti(160);
});

/* CONFETTI */
function launchConfetti(amount = 110) {
  const colors = ['#f04d43', '#edbb50', '#719b71', '#7990c4', '#c37c9d', '#d58a4a', '#222222'];
  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty('--drift', `${Math.round((Math.random() - .5) * 260)}px`);
    piece.style.setProperty('--spin', `${Math.round(300 + Math.random() * 900)}deg`);
    piece.style.setProperty('--duration', `${2.5 + Math.random() * 2.2}s`);
    piece.style.animationDelay = `${Math.random() * .75}s`;
    document.body.appendChild(piece);
    window.setTimeout(() => piece.remove(), 6000);
  }
}

/*
############################################################
.V.A.R.I.A.B.L.E.S.
############################################################
*/
//  PATHS
const relDir = new URL("./", document.currentScript.src);
const srcURL = (filename) => new URL(`./sources/${filename}`, relDir).href;

//  MAIN BLOCKS
const lft = document.getElementById("LEFT");
const rgt = document.getElementById("RIGHT");

//  AUDIO
const foo = document.getElementById("sound");
const params = new URLSearchParams(window.location.search);
const bar = params.get("src") || "fallBack";
const ogg = document.createElement("source");
ogg.src = srcURL(`${bar}.ogg`);
ogg.type = "audio/ogg";
const aac = document.createElement("source");
aac.src = srcURL(`${bar}.m4a`);
aac.type = "audio/mp4";

//  PLAY / PAUSE BUTTON
const btn = document.getElementById("playerButton");
const playBtn = document.getElementById("playButton");
const pauseBtn = document.getElementById("pauseButton");

//  TIMELINE
const prg = document.getElementById("timeLine");
let prgW = prg.offsetWidth;
new ResizeObserver
(
  () =>
  {
    prgW = prg.offsetWidth;
  }
).observe(prg);
let initPrg = true;
let soFar = 0;
let soFarPx = 0;
let soFarH = 0;
////  Manual
let scrub = false;

//  TIME-CODE
const tc = document.getElementById("TC");
let totTimeTxt = "00:00";

//  MUTE BUTTON
const STFUbtn = document.getElementById("mute");

//  PSEUDO-METADATA
const ttl = document.getElementById("trackDesc");

//  FADER
const kFromDB = 1.1220184543;
const minDB = -30;
const maxDB = 0;
const ratDB = 1 / (maxDB - minDB);
const fdr = document.getElementById("fader");
let fdrH = fdr.offsetHeight;
new ResizeObserver
(
  () =>
  {
    fdrH = fdr.offsetHeight;
  }
).observe(fdr);
let lvlDB = maxDB;
let lvlRaw = 1;
let lvlPx = 0;

//  DB LABEL
const lblDB = document.getElementById("numDB");

/*
############################################################
.F.U.N.C.T.I.O.N.S.
############################################################
*/
//  Update timeline
////  Manual
function manScrub(sec)
{
  const maxTime = foo.duration;
  if ( !Number.isFinite(maxTime) || maxTime <= 0 ) return;

  const fixTime = Math.min( maxTime, Math.max(0, sec) );

  soFar = fixTime / maxTime;
  soFarPx = soFar * prgW;
  soFarH = Math.floor(soFar * 360);

  prg.value = fixTime;
  lft.style.setProperty('--soFar', soFar);
  lft.style.setProperty('--soFarPx', soFarPx + 'px');
  lft.style.setProperty('--soFarH', soFarH);

  updTC(fixTime);
}
function relScrub()
{
  if (!scrub) return;
  scrub = false;
  if ( !foo.paused && !foo.ended )
  {
    requestAnimationFrame(tick);
  }
}
////  Auto
function tick()
{
  if
  (
    foo.paused
    || foo.ended
    || !Number.isFinite(foo.duration)
    || foo.duration <= 0
  ) return;

  if (!scrub)
  {
    soFar = foo.currentTime / foo.duration;
    soFarPx = soFar * prgW;
    soFarH = Math.floor(soFar * 360);

    prg.value = foo.currentTime;
    lft.style.setProperty('--soFar', soFar);
    lft.style.setProperty('--soFarPx', soFarPx + 'px');
    lft.style.setProperty('--soFarH', soFarH);

    updTC(foo.currentTime);
  }

  requestAnimationFrame(tick);
}

//  Time code
////  Format
function formatTime(sec)
{
  if (!Number.isFinite(sec) || sec < 0) return "00:00";

  const tmp = Math.floor(sec);
  const mm = Math.floor(tmp / 60);
  const ss = tmp % 60;

  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
////  Update
function updTC(sec)
{
  const tmp = Number.isFinite(sec) && sec > 0 ?
  formatTime(sec) :
  "00:00";

  tc.textContent = `${tmp} / ${totTimeTxt}`;
}
////  Get / set total duration
function initTTC()
{
  if ( Number.isFinite(foo.duration) && foo.duration > 0 )
  {
    totTimeTxt = formatTime(foo.duration);
    prg.max = foo.duration;
  }

  updTC(foo.currentTime);
}

//  FADER
//// Get pos
function setFdrPos(dB)
{
  const fixDB = Number.isFinite(dB) ? dB : maxDB;
  lvlDB = Math.min( maxDB, Math.max(minDB, fixDB) );

  lvlRaw = Math.min( 1, Math.max(0, kFromDB ** lvlDB) );
  foo.volume = lvlRaw;

  lvlPx = (lvlDB - minDB) * ratDB * fdrH;

  rgt.style.setProperty("--lvlDB", lvlDB);
  rgt.style.setProperty("--lvlRaw", lvlRaw);
  rgt.style.setProperty("--lvlPx", `${lvlPx}px`);
}

//  DB LABEL
function updLblDB()
{
  if (foo.muted)
  {
    lblDB.textContent = "\u2212\u221e";
    return;
  }

  if (lvlDB === 0)
  {
    lblDB.textContent = "0";
  }
  else if (lvlDB < 0)
  {
    lblDB.textContent = `\u2212${Math.abs(lvlDB)}`;
  }
  else
  {
    lblDB.textContent = `\u002b${lvlDB}`;
  }
}

/*
############################################################
.D.O.M. .I.N.T.E.R.A.C.T.I.O.N.
############################################################
*/
//  Create audio source
foo.append(ogg, aac);

//  Init timeline + time code
foo.addEventListener(
  "loadedmetadata",
  () =>
  {
    initTTC();

    if (initPrg)
    {
      prg.value = 0;
      initPrg = false;
    }
  }
);
foo.addEventListener("durationchange", initTTC);

//  Play / pause on click
btn.addEventListener
(
  "click",
  () =>
  {
    if (foo.paused)
    {
      foo.play();

      playBtn.classList.add('NOPE');
      pauseBtn.classList.remove('NOPE');
    }
    else
    {
      foo.pause();

      playBtn.classList.remove('NOPE');
      pauseBtn.classList.add('NOPE');
    }
  }
);

//  Playback ——> timeline
foo.addEventListener
(
  "play",
  () => requestAnimationFrame(tick)
);
foo.addEventListener
(
  "ended",
  () =>
  {
    soFar = soFarPx = soFarH = prg.value = 0;

    lft.style.setProperty('--soFar', soFar);
    lft.style.setProperty('--soFarPx', soFarPx + 'px');

    playBtn.classList.remove('NOPE');
    pauseBtn.classList.add('NOPE');

    updTC(0);
  }
);

//  Manual scrub
prg.addEventListener
(
  "pointerdown",
  () =>
  {
    scrub = true;
  }
);
prg.addEventListener
(
  "input",
  () =>
  {
    const tgtTime = parseFloat(prg.value);
    manScrub(tgtTime);
    foo.currentTime = tgtTime;
  }
);
prg.addEventListener( "pointerup", relScrub );
prg.addEventListener( "pointercancel", relScrub );
prg.addEventListener( "change", relScrub );

//  Mute button
STFUbtn.addEventListener
(
  "click", () =>
  {
    foo.muted = !foo.muted;
    STFUbtn.setAttribute("aria-pressed", String(foo.muted));
    STFUbtn.classList.toggle("muted", foo.muted);

    updLblDB();
  }
);

//  Get + print Title (pseudo-metadata)
fetch( srcURL(`${bar}.txt`) )
  .then
  (
    (res) =>
    {
      if (!res.ok) throw new Error("Someone's a shitty dev...");
      return res.text();
    }
  )
  .then
  (
    (text) =>
    {
      ttl.innerHTML = text;
    }
  )

  //  Fader
  ////  Init
  setFdrPos( parseFloat(fdr.value) );
  ////  Update
  fdr.addEventListener
  (
    "input",
    () =>
    {
      setFdrPos( parseFloat(fdr.value) );
      updLblDB();
    }
  );
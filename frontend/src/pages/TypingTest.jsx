import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import Timer from '../components/Timer.jsx';

const MAX_WARNINGS = 3;

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.05;
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {
    // AudioContext unavailable — fail silently, not critical to the test
  }
}

export default function TypingTest() {
  const { competitionId } = useParams();
  const navigate = useNavigate();

  const [competition, setCompetition] = useState(null);
  const [passage, setPassage] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading | countdown | running | submitted
  const [countdown, setCountdown] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [keystrokes, setKeystrokes] = useState(0);
  const [backspaces, setBackspaces] = useState(0);
  const [warnings, setWarnings] = useState(0);
  const [warningMessage, setWarningMessage] = useState('');
  const [liveStats, setLiveStats] = useState({ wpm: 0, accuracy: 100, errors: 0 });

  const startTimeRef = useRef(null);
  const textareaRef = useRef(null);
  const disqualifiedRef = useRef(false);

  // Load competition + a random passage for its level
  useEffect(() => {
    async function load() {
      const { data: compData } = await api.get(`/competitions/${competitionId}`);
      setCompetition(compData.competition);
      setSecondsLeft(compData.competition.durationSeconds);

      const { data: passageData } = await api.get(`/passages/random/${compData.competition.level}`);
      setPassage(passageData.passage);
      setPhase('countdown');
    }
    load();
  }, [competitionId]);

  // 3-2-1 countdown before test starts
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown === 0) {
      setPhase('running');
      startTimeRef.current = Date.now();
      setTimeout(() => textareaRef.current?.focus(), 50);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  const submitResult = useCallback(
    async (disqualified = false) => {
      if (disqualifiedRef.current) return; // avoid double-submit
      disqualifiedRef.current = true;

      const timeTakenSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      try {
        await api.post('/results/submit', {
          competitionId,
          passageId: passage._id,
          typedText,
          timeTakenSeconds,
          totalKeystrokes: keystrokes,
          backspaceCount: backspaces,
          disqualified,
          warnings,
        });
      } finally {
        setPhase('submitted');
      }
    },
    [competitionId, passage, typedText, keystrokes, backspaces, warnings]
  );

  // Countdown timer while test is running
  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      submitResult(false);
      return;
    }
    if (secondsLeft <= 10) beep();

    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, secondsLeft, submitResult]);

  // Auto-save every second to localStorage so a refresh doesn't lose progress
  useEffect(() => {
    if (phase !== 'running') return;
    const t = setInterval(() => {
      localStorage.setItem(
        `typing-autosave-${competitionId}`,
        JSON.stringify({ typedText, keystrokes, backspaces })
      );
    }, 1000);
    return () => clearInterval(t);
  }, [phase, typedText, keystrokes, backspaces, competitionId]);

  // Anti-cheat: disable copy/paste/right-click, warn on tab switch
  useEffect(() => {
    if (phase !== 'running') return;

    const blockAction = (e) => e.preventDefault();

    function registerWarning(reason) {
      setWarnings((w) => {
        const next = w + 1;
        setWarningMessage(`Warning ${next}/${MAX_WARNINGS}: ${reason}`);
        if (next >= MAX_WARNINGS) {
          submitResult(true);
        }
        return next;
      });
    }

    function handleVisibility() {
      if (document.hidden) registerWarning('You left the test window.');
    }
    function handleBeforeUnload(e) {
      e.preventDefault();
      e.returnValue = '';
    }

    document.addEventListener('copy', blockAction);
    document.addEventListener('paste', blockAction);
    document.addEventListener('contextmenu', blockAction);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('copy', blockAction);
      document.removeEventListener('paste', blockAction);
      document.removeEventListener('contextmenu', blockAction);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [phase, submitResult]);

  function handleChange(e) {
    const value = e.target.value;
    if (value.length < typedText.length) setBackspaces((b) => b + 1);
    setKeystrokes((k) => k + 1);
    setTypedText(value);

    // Live client-side stats (server recalculates authoritatively on submit)
    const elapsedMin = Math.max((Date.now() - startTimeRef.current) / 60000, 1 / 60);
    const wordsTyped = value.trim().length ? value.trim().split(/\s+/).length : 0;
    const wpm = Math.round(wordsTyped / elapsedMin);

    const originalWords = passage.text.trim().split(/\s+/);
    const typedWords = value.trim().length ? value.trim().split(/\s+/) : [];
    let correct = 0;
    typedWords.forEach((w, i) => {
      if (w === originalWords[i]) correct += 1;
    });
    const accuracy = typedWords.length ? Math.round((correct / typedWords.length) * 100) : 100;
    const errors = typedWords.length - correct;

    setLiveStats({ wpm, accuracy, errors });
  }

  function handlePaste(e) {
    e.preventDefault();
  }

  if (phase === 'loading' || !passage || !competition) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading test...</div>;
  }

  if (phase === 'countdown') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-8xl font-bold">{countdown === 0 ? 'GO!' : countdown}</div>
      </div>
    );
  }

  if (phase === 'submitted') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Test Submitted!</h2>
        <p className="text-slate-500">Your result has been recorded.</p>
        <button
          onClick={() => navigate(`/leaderboard/${competitionId}`)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium"
        >
          View Leaderboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 no-select" onContextMenu={(e) => e.preventDefault()}>
      <div className="max-w-3xl mx-auto">
        {warningMessage && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm font-medium">
            {warningMessage}
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <Timer secondsLeft={secondsLeft} totalSeconds={competition.durationSeconds} />
          <div className="flex gap-6 text-center">
            <div>
              <p className="text-2xl font-bold text-slate-800">{liveStats.wpm}</p>
              <p className="text-xs text-slate-500">WPM</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{liveStats.accuracy}%</p>
              <p className="text-xs text-slate-500">Accuracy</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{liveStats.errors}</p>
              <p className="text-xs text-slate-500">Errors</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-4 leading-relaxed text-lg text-slate-700 select-none">
          {passage.text}
        </div>

        <div className="w-full bg-slate-200 rounded-full h-2 mb-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{
              width: `${Math.min((typedText.length / passage.text.length) * 100, 100)}%`,
            }}
          />
        </div>

        <textarea
          ref={textareaRef}
          value={typedText}
          onChange={handleChange}
          onPaste={handlePaste}
          onCopy={(e) => e.preventDefault()}
          rows={6}
          className="w-full p-4 border-2 border-slate-300 focus:border-blue-500 rounded-xl focus:outline-none text-lg"
          placeholder="Start typing here..."
        />

        <button
          onClick={() => submitResult(false)}
          className="mt-4 bg-slate-800 hover:bg-slate-900 text-white px-5 py-2.5 rounded-lg font-medium"
        >
          Submit Now
        </button>
      </div>
    </div>
  );
}

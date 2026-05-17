import React, { useEffect, useRef, useState } from "react";

export default function TruthGuardFamily() {
  const [participants, setParticipants] = useState([]);
  const [name, setName] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1][0].transcript;
      const speaker = participants[0] || "Pessoa";
      setTranscript((prev) => [...prev, { speaker, text: last }]);

      // Simulação simples de inconsistência
      if (last.toLowerCase().includes("nunca")) {
        speak(
          `${speaker}, atenção: há possível inconsistência no que você está dizendo.`
        );
      }
    };

    recognition.onend = () => {
      if (listening) recognition.start();
    };

    recognitionRef.current = recognition;
  }, [participants, listening]);

  const speak = (text) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "pt-BR";
    window.speechSynthesis.speak(utter);
  };

  const addParticipant = () => {
    if (!name.trim()) return;
    setParticipants([...participants, name]);
    setName("");
  };

  const startSession = () => {
    if (recognitionRef.current) {
      setListening(true);
      recognitionRef.current.start();
      speak("Sessão iniciada.");
    }
  };

  const stopSession = () => {
    setListening(false);
    recognitionRef.current?.stop();
    speak("Sessão encerrada.");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h1 className="text-3xl font-bold">TruthGuard Family MVP</h1>
          <p className="text-slate-600">
            Versão funcional inicial com microfone e resposta por voz.
          </p>
        </div>

        {/* Participants Section */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-3">Participantes</h2>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addParticipant()}
              className="flex-1 border rounded-lg p-3"
              placeholder="Nome"
            />
            <button
              onClick={addParticipant}
              className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700 transition"
            >
              Adicionar
            </button>
          </div>
          <div className="mt-3 text-sm text-slate-600">
            {participants.length > 0
              ? participants.join(", ")
              : "Nenhum participante"}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="bg-white rounded-2xl shadow p-6 flex gap-3">
          <button
            onClick={startSession}
            disabled={listening}
            className="flex-1 bg-green-600 text-white rounded-lg p-3 hover:bg-green-700 transition disabled:opacity-50"
          >
            START
          </button>
          <button
            onClick={stopSession}
            disabled={!listening}
            className="flex-1 bg-red-600 text-white rounded-lg p-3 hover:bg-red-700 transition disabled:opacity-50"
          >
            STOP
          </button>
        </div>

        {/* Transcript Section */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Transcrição</h2>
          <div className="bg-slate-50 rounded-xl p-4 h-72 overflow-auto">
            {transcript.map((t, i) => (
              <p key={i} className="mb-2">
                <b className="text-blue-600">{t.speaker}:</b> {t.text}
              </p>
            ))}
            {!transcript.length && (
              <p className="text-slate-400">Aguardando áudio...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

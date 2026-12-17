import { useState } from "react";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

/**
 * TODO (Voice Lesson — Custom Hook with Web Speech API!):
 * Build `useVoiceInput(onTranscript)` so visitors can click 🎤 and talk to Gab.AI for $0!
 *
 * Steps:
 * 1. Check browser support:
 *    const SpeechRecognition = (window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }).SpeechRecognition
 *      || (window as unknown as { webkitSpeechRecognition?: SpeechCtor }).webkitSpeechRecognition;
 * 2. Track `isListening` with `useState(false)`.
 * 3. Write `startListening()`:
 *    - If `!SpeechRecognition || isListening`, return early.
 *    - Create `const rec = new SpeechRecognition();`
 *    - Set `rec.lang = "en-US"; rec.interimResults = false;`
 *    - Set `rec.onresult = (e) => { const text = e.results[0]?.[0]?.transcript ?? ""; if (text) onTranscript(text); };`
 *    - Set `rec.onend = () => setIsListening(false);` and `rec.onerror = () => setIsListening(false);`
 *    - Call `setIsListening(true); rec.start();`
 * 4. Return `{ isSupported: Boolean(SpeechRecognition), isListening, startListening }`.
 */
export function useVoiceInput(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);

  const SpeechRecognition = (window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }).SpeechRecognition ||
  (window as unknown as { webkitSpeechRecognition?: SpeechCtor }).webkitSpeechRecognition;
  return {
    isSupported: Boolean(SpeechRecognition),
    isListening,
    startListening: () => {
      if(!SpeechRecognition || isListening){
        return
      }
      const rec = new SpeechRecognition();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.onresult = (e) =>{const text = e.results[0]?.[0]?.transcript ?? ""; if(text) onTranscript(text);};
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      setIsListening(true); 
      rec.start();
    },
  };
}

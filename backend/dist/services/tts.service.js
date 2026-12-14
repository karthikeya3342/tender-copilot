import { UpstreamError } from "../errors/AppError.js";
import { fetchGetWithRetry } from "../lib/http.js";
export class TtsService {
    async synthesizeSpeech(text, lang = "kn") {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${encodeURIComponent(lang)}&client=tw-ob&ttsspeed=0.9`;
        const res = await fetchGetWithRetry(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            },
        }, { timeoutMs: 8000, retries: 2 });
        if (!res.ok) {
            throw new UpstreamError("TTS upstream returned an error", res.status >= 500 ? 502 : res.status);
        }
        const arrayBuffer = await res.arrayBuffer();
        return Buffer.from(arrayBuffer);
    }
}
//# sourceMappingURL=tts.service.js.map
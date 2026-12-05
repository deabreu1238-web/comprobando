import sys, time, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
ref, out, text = sys.argv[1], sys.argv[2], sys.argv[3]
ex = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
cfg = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
t0 = time.time()
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
t1 = time.time()
torch.manual_seed(7)
wav = m.generate(text, language_id="es", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg)
ta.save(out, wav, m.sr)
print("carga %.0fs, generación %.0fs, dura %.1fs" % (t1 - t0, time.time() - t1, wav.shape[-1] / m.sr))

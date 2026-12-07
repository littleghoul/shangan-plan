import math
import os
import struct
import subprocess
import wave
from PIL import Image, ImageDraw, ImageFont

ROOT = r"C:\Users\yongf\.gemini\antigravity\scratch\shangan-action"
WORK = os.path.join(ROOT, "promo_build_landscape")
os.makedirs(WORK, exist_ok=True)

OUT_MP4 = os.path.join(ROOT, "quanneng-xingtu-promo-landscape.mp4")

SHOT_LOBBY = r"C:\Users\yongf\.gemini\antigravity\brain\31a0bd04-4a1d-4269-8415-3f863f941927\browser_sandbox\screenshots\step_13_shot_1.png"
SHOT_DEPLOY = r"C:\Users\yongf\.gemini\antigravity\brain\31a0bd04-4a1d-4269-8415-3f863f941927\browser_sandbox\screenshots\step_15_shot_1.png"
SHOT_OPERATORS = r"C:\Users\yongf\.gemini\antigravity\brain\0902d2a7-06e5-4a6e-adb3-476567aafb0e\browser_sandbox\screenshots\step_8_shot_1.png"
SHOT_STASH = r"C:\Users\yongf\.gemini\antigravity\brain\0902d2a7-06e5-4a6e-adb3-476567aafb0e\browser_sandbox\screenshots\step_10_shot_1.png"
SHOT_VAULT = r"C:\Users\yongf\.gemini\antigravity\brain\60edc474-6538-46e1-88b0-7fea61d3de51\browser_sandbox\screenshots\step_4_shot_4.png"
SHOT_SETTINGS = r"C:\Users\yongf\.gemini\antigravity\brain\0902d2a7-06e5-4a6e-adb3-476567aafb0e\browser_sandbox\screenshots\step_14_shot_1.png"
SHOT_COMBAT = r"C:\Users\yongf\.gemini\antigravity\brain\0902d2a7-06e5-4a6e-adb3-476567aafb0e\browser_sandbox\screenshots\step_20_shot_1.png"

FONT_BOLD = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msyh.ttc"

W, H = 1920, 1080
FPS = 30

GREEN = (34, 255, 102)
AMBER = (245, 176, 65)
RED = (255, 59, 78)
BLUE = (56, 189, 248)
PURPLE = (192, 132, 252)
WHITE = (242, 248, 245)

SCENES = [
    {
        "id": "l0_boot",
        "type": "boot",
        "text": "欢迎启动全能星途径！一款把公考刷题做成三角洲搜打撤的硬核战术学习软件！",
        "caption": "全能星途径 · 公考搜打撤战术系统",
        "tag": "00 // 系统启动",
        "border": GREEN,
        "shot": SHOT_LOBBY,
        "cursor_start": (0.5, 0.5),
        "cursor_end": (0.5, 0.5),
        "move_start_p": 0.99,
        "click_p": 0.99,
    },
    {
        "id": "l1_lobby",
        "text": "进入一屏战术大厅，每日打卡、战备任务、模块数据一应俱全，点击出击配装直接开战！",
        "caption": "一屏式战术大厅 · 打卡任务全集成",
        "tag": "01 // 行动基地",
        "border": GREEN,
        "shot": SHOT_LOBBY,
        "cursor_start": (0.28, 0.36),
        "cursor_end": (0.84, 0.59),
        "move_start_p": 0.42,
        "click_p": 0.58,
    },
    {
        "id": "l2_deploy",
        "text": "零号大坝、长弓溪谷、航天基地三大战区任选！内置一千八百三十道精选真题八大专项一屏切换，配好防弹板直接空降！",
        "caption": "三大战区 · 1,830 题一屏自由配装",
        "tag": "02 // 出击配装",
        "border": AMBER,
        "shot": SHOT_DEPLOY,
        "cursor_start": (0.34, 0.32),
        "cursor_end": (0.85, 0.78),
        "move_start_p": 0.44,
        "click_p": 0.60,
    },
    {
        "id": "l3_combat",
        "text": "真实公考搜打撤实战！答对开箱摸大红，三连击触发火力全开，每五题博弈撤离，答错自动收进错题本并附详细解析！",
        "caption": "核心玩法 · 答题摸大红 · 3连击火力全开",
        "tag": "03 // 搜打撤实战",
        "border": RED,
        "shot": SHOT_COMBAT,
        "cursor_start": (0.48, 0.46),
        "cursor_end": (0.84, 0.76),
        "move_start_p": 0.40,
        "click_p": 0.56,
    },
    {
        "id": "l4_operators",
        "text": "六位特战干员自带专属被动与主动技能！双项排除、时间冻结、护甲急救，连击充能一键逆转，选中确认即可切换出战！",
        "caption": "6 位特战干员 · 专属主动战术技能",
        "tag": "04 // 特战干员",
        "border": BLUE,
        "shot": SHOT_OPERATORS,
        "cursor_start": (0.20, 0.36),
        "cursor_end": (0.80, 0.66),
        "move_start_p": 0.42,
        "click_p": 0.58,
    },
    {
        "id": "l5_stash",
        "text": "带出的大红战利品可永久陈列，也能在黑市换小星币采购防弹插板与安全箱扩容卡，越刷越上头！",
        "caption": "战利品陈列馆 · 战术黑市补给",
        "tag": "05 // 战利品黑市",
        "border": AMBER,
        "shot": SHOT_STASH,
        "cursor_start": (0.36, 0.40),
        "cursor_end": (0.76, 0.34),
        "move_start_p": 0.40,
        "click_p": 0.56,
    },
    {
        "id": "l6_vault",
        "text": "题库仓库支持全量搜索、错题本、收藏，还能一键导入你自己的专属题库！",
        "caption": "1,830 题库检索 · 支持一键导入自定义题库",
        "tag": "06 // 题库仓库",
        "border": PURPLE,
        "shot": SHOT_VAULT,
        "cursor_start": (0.46, 0.32),
        "cursor_end": (0.85, 0.13),
        "move_start_p": 0.36,
        "click_p": 0.54,
    },
    {
        "id": "l7_settings",
        "text": "设置中心集成一键在线热更新、实时数据汇总与意见反馈，安卓和网页双端免费畅玩，快来体验全能星途径吧！",
        "caption": "全能星途径 · 在线热更新 · 安卓 & 网页双端畅玩",
        "tag": "07 // 设置与热更新",
        "border": GREEN,
        "shot": SHOT_SETTINGS,
        "cursor_start": (0.62, 0.54),
        "cursor_end": (0.38, 0.29),  # 「检查更新」按钮
        "move_start_p": 0.38,
        "click_p": 0.54,
    },
]


def font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


def ease_in_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 3 * x * x - 2 * x * x * x


def get_audio_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    ).strip()
    return float(out)


def generate_voiceovers():
    durations = []
    vo_files = []
    for sc in SCENES:
        mp3 = os.path.join(WORK, f"{sc['id']}.mp3")
        subprocess.run(
            [
                "edge-tts",
                "--voice",
                "zh-CN-YunjianNeural",
                "--rate=+26%",
                "--text",
                sc["text"],
                "--write-media",
                mp3,
            ],
            check=True,
        )
        dur = get_audio_duration(mp3) + 0.12
        durations.append(dur)
        vo_files.append(mp3)
        print(f"VO {sc['id']}: {dur:.2f}s")
    return vo_files, durations


def synthesize_audio_bed(total_sec: float, cut_times: list[float], click_times: list[float], out_wav: str):
    sr = 44100
    n_samples = int(total_sec * sr)
    bpm = 126.0
    beat_sec = 60.0 / bpm
    bass_notes = [55.0, 55.0, 65.41, 49.0]

    buf = bytearray()
    for i in range(n_samples):
        t = i / sr
        beat_idx = int(t / beat_sec)
        beat_phase = (t % beat_sec) / beat_sec
        bar_idx = (beat_idx // 4) % len(bass_notes)
        f_bass = bass_notes[bar_idx]

        sub_phase = (t % (beat_sec / 2)) / (beat_sec / 2)
        bass = math.sin(2 * math.pi * f_bass * t) * math.exp(-sub_phase * 4.2) * 0.25
        kick = math.sin(2 * math.pi * (110.0 * math.exp(-beat_phase * 18.0) + 42.0) * beat_phase * beat_sec) * math.exp(-beat_phase * 15.0) * 0.28
        hat_phase = ((t + beat_sec / 2) % beat_sec) / beat_sec
        hat = (math.sin(t * 9876.5) * math.sin(t * 4321.1)) * math.exp(-hat_phase * 35.0) * 0.05

        impact = 0.0
        for ct in cut_times:
            dt = t - ct
            if 0.0 <= dt < 0.32:
                impact += math.sin(2 * math.pi * (90.0 * math.exp(-dt * 7.0) + 34.0) * dt) * math.exp(-dt * 6.0) * 0.34

        click_sfx = 0.0
        for clt in click_times:
            dt = t - clt
            if 0.0 <= dt < 0.08:
                click_sfx += math.sin(2 * math.pi * 1450.0 * dt) * math.exp(-dt * 75.0) * 0.68
                click_sfx += math.sin(2 * math.pi * 620.0 * dt) * math.exp(-dt * 55.0) * 0.45

        val = bass + kick + hat + impact + click_sfx
        if t < 0.3:
            val *= t / 0.3
        if t > total_sec - 0.5:
            val *= max(0.0, (total_sec - t) / 0.5)

        sample = max(-32767, min(32767, int(val * 32767 * 0.85)))
        buf += struct.pack("<h", sample)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf)
    print(f"Synthesized Landscape BGM + Click SFX: {total_sec:.2f}s")


def draw_mouse_cursor(draw: ImageDraw.ImageDraw, x: int, y: int, click_age: float, accent):
    if 0.0 <= click_age < 0.42:
        rp = click_age / 0.42
        r1 = int(14 + 86 * rp)
        r2 = int(8 + 54 * rp)
        alpha = int(245 * (1.0 - rp))
        draw.ellipse((x - r1, y - r1, x + r1, y + r1), outline=(*accent, alpha), width=6)
        draw.ellipse((x - r2, y - r2, x + r2, y + r2), outline=(255, 255, 255, alpha), width=3)
        if click_age < 0.14:
            draw.ellipse((x - 18, y - 18, x + 18, y + 18), fill=(*accent, 145))

    scale = 0.84 if 0.0 <= click_age < 0.12 else 1.0
    pts = [
        (0, 0),
        (0, 52),
        (13, 40),
        (22, 58),
        (31, 53),
        (22, 35),
        (39, 35),
    ]
    poly = [(int(x + px * scale), int(y + py * scale)) for px, py in pts]
    shadow_poly = [(px + 4, py + 5) for px, py in poly]
    draw.polygon(shadow_poly, fill=(0, 0, 0, 190))
    draw.polygon(poly, fill=(255, 255, 255, 255), outline=(8, 16, 12, 255), width=3)


def main():
    vo_files, durations = generate_voiceovers()
    total_sec = sum(durations)

    vo_concat = os.path.join(WORK, "vo_full.wav")
    filter_parts = []
    inputs = []
    for idx, (vf, dur) in enumerate(zip(vo_files, durations)):
        inputs += ["-i", vf]
        filter_parts.append(f"[{idx}:a]apad=whole_dur={dur:.3f}[a{idx}]")
    concat_in = "".join(f"[a{i}]" for i in range(len(vo_files)))
    filter_str = ";".join(filter_parts) + f";{concat_in}concat=n={len(vo_files)}:v=0:a=1[outa]"
    subprocess.run(["ffmpeg", "-y", *inputs, "-filter_complex", filter_str, "-map", "[outa]", vo_concat], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    cut_times = []
    click_times = []
    acc = 0.0
    for sc, d in zip(SCENES, durations):
        cut_times.append(acc)
        click_times.append(acc + d * sc["click_p"])
        acc += d

    bgm_wav = os.path.join(WORK, "bgm.wav")
    synthesize_audio_bed(total_sec, cut_times, click_times, bgm_wav)

    mixed_audio = os.path.join(WORK, "audio_mix.aac")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            vo_concat,
            "-i",
            bgm_wav,
            "-filter_complex",
            "[0:a]volume=1.22[v];[1:a]volume=0.25[b];[v][b]amix=inputs=2:duration=first:dropout_transition=2[m]",
            "-map",
            "[m]",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            mixed_audio,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Pre-scale all 7 real 1280x720 screenshots to crisp full-bleed 1920x1080!
    shots = {sc["id"]: Image.open(sc["shot"]).convert("RGB").resize((W, H), Image.Resampling.LANCZOS) for sc in SCENES}

    f_cap = font(42, True)
    f_boot_title = font(96, True)
    f_boot_sub = font(28, True)
    f_boot_log = font(22, False)
    f_boot_tri = font(34, True)

    BOOT_LOGS = [
        (0.10, "[OK] NEURAL TACTICAL HUD INITIALIZED"),
        (0.32, "[OK] MOUNTING 1,830 REAL EXAM ARSENAL"),
        (0.58, "[OK] 6 SPECIAL OPERATORS ONLINE"),
        (0.80, "[OK] EXTRACTION PROTOCOL ARMED // READY"),
    ]

    # Pre-build subtle grid background for animated Boot Sequence intro
    boot_bg = Image.new("RGB", (W, H), (5, 9, 7))
    bg_draw = ImageDraw.Draw(boot_bg, "RGBA")
    for gx in range(0, W, 48):
        bg_draw.line([(gx, 0), (gx, H)], fill=(34, 255, 102, 16), width=1)
    for gy in range(0, H, 48):
        bg_draw.line([(0, gy), (W, gy)], fill=(34, 255, 102, 16), width=1)
    # Corner HUD reticles
    for (x1, y1, x2, y2) in [
        (42, 42, 92, 42), (42, 42, 42, 92),
        (W - 42, 42, W - 92, 42), (W - 42, 42, W - 42, 92),
        (42, H - 42, 92, H - 42), (42, H - 42, 42, H - 92),
        (W - 42, H - 42, W - 92, H - 42), (W - 42, H - 42, W - 42, H - 92),
    ]:
        bg_draw.line([(x1, y1), (x2, y2)], fill=(34, 255, 102, 180), width=4)

    ff_cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-s",
        f"{W}x{H}",
        "-pix_fmt",
        "rgb24",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-i",
        mixed_audio,
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "copy",
        "-shortest",
        "-movflags",
        "+faststart",
        OUT_MP4,
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)

    for s_idx, (sc, dur) in enumerate(zip(SCENES, durations)):
        n_frames = int(round(dur * FPS))
        base_img = shots[sc["id"]]
        sx, sy = sc["cursor_start"]
        ex, ey = sc["cursor_end"]
        ms = sc["move_start_p"]
        click_p = sc["click_p"]
        border = sc["border"]

        # Split voiceover text into crisp synced subtitle chunks (16-22 chars per line)
        raw_parts = [pt.strip() for pt in sc["text"].replace("！", "！|").replace("？", "？|").replace("，", "，|").split("|") if pt.strip()]
        chunks = []
        buf = ""
        for pt in raw_parts:
            if len(buf) + len(pt) <= 22:
                buf += pt
            else:
                if buf:
                    chunks.append(buf)
                buf = pt
        if buf:
            chunks.append(buf)

        for f_idx in range(n_frames):
            p = f_idx / max(1, n_frames - 1)
            t_local = p * dur

            if sc.get("type") == "boot":
                frame = boot_bg.copy()
                draw = ImageDraw.Draw(frame, "RGBA")

                # Sweeping green horizontal scan beam
                beam_y = int((p * 1.4 % 1.0) * H)
                draw.rectangle((0, beam_y - 3, W, beam_y + 3), fill=(34, 255, 102, 170))
                draw.rectangle((0, beam_y - 18, W, beam_y + 18), fill=(34, 255, 102, 32))

                # Rotating radar rings & sweep around center triangle emblem
                rcx, rcy = W // 2, 315
                draw.ellipse((rcx - 135, rcy - 135, rcx + 135, rcy + 135), outline=(34, 255, 102, 120), width=3)
                draw.ellipse((rcx - 98, rcy - 98, rcx + 98, rcy + 98), outline=(34, 255, 102, 180), width=2)
                ang = p * 720.0
                draw.pieslice((rcx - 132, rcy - 132, rcx + 132, rcy + 132), start=ang, end=ang + 62, fill=(34, 255, 102, 55))

                # Glowing triangle emblem
                draw.polygon([(rcx, rcy - 78), (rcx + 86, rcy + 64), (rcx - 86, rcy + 64)], outline=GREEN, fill=(34, 255, 102, 55), width=5)
                tb = draw.textbbox((0, 0), "星途", font=f_boot_tri)
                draw.text((rcx - (tb[2] - tb[0]) // 2, rcy + 6), "星途", font=f_boot_tri, fill=GREEN)

                # Glitch-accent title
                title_txt = "全能星途径"
                ttb = draw.textbbox((0, 0), title_txt, font=f_boot_title)
                tx = (W - (ttb[2] - ttb[0])) // 2
                if int(t_local * 12) % 9 == 0:
                    draw.text((tx - 4, 486), title_txt, font=f_boot_title, fill=RED)
                    draw.text((tx + 4, 486), title_txt, font=f_boot_title, fill=GREEN)
                draw.text((tx, 486), title_txt, font=f_boot_title, fill=WHITE)

                sub_txt = "OMNI STAR PATH // TACTICAL EXTRACTION V2.6"
                stb = draw.textbbox((0, 0), sub_txt, font=f_boot_sub)
                draw.text(((W - (stb[2] - stb[0])) // 2, 608), sub_txt, font=f_boot_sub, fill=GREEN)

                # Live climbing progress bar + boot logs
                pct = min(100, int(p * 112))
                pb_x0, pb_x1, pb_y = 610, 1310, 676
                draw.rectangle((pb_x0, pb_y, pb_x1, pb_y + 14), fill=(16, 28, 22, 220), outline=(34, 255, 102, 160), width=2)
                draw.rectangle((pb_x0 + 2, pb_y + 2, pb_x0 + 2 + int((pb_x1 - pb_x0 - 4) * pct / 100), pb_y + 12), fill=GREEN)
                draw.text((pb_x0, pb_y - 30), "SYSTEM BOOT SEQUENCE", font=f_boot_log, fill=(140, 170, 155))
                draw.text((pb_x1 - 65, pb_y - 30), f"{pct}%", font=f_boot_log, fill=GREEN)

                ly = 716
                for at, line in BOOT_LOGS:
                    if p >= at:
                        draw.text((pb_x0, ly), line, font=f_boot_log, fill=GREEN if at >= 0.8 else (165, 195, 180))
                        ly += 34
            else:
                frame = base_img.copy()
                draw = ImageDraw.Draw(frame, "RGBA")

                # Subtle click screen flash
                click_age = t_local - (dur * click_p)
                if 0.0 <= click_age < 0.14:
                    flash_a = int(42 * (1.0 - click_age / 0.14))
                    draw.rectangle((0, 0, W, H), fill=(*border, flash_a))

            # Clean synced movie-style subtitle directly over the full-bleed UI (zero bottom whitespace!)
            sub_idx = min(len(chunks) - 1, int(p * len(chunks)))
            sub_text = chunks[sub_idx].rstrip("，。")
            sb = draw.textbbox((0, 0), sub_text, font=f_cap)
            sw = sb[2] - sb[0]
            pad_x = 34
            box_x0 = (W - sw) // 2 - pad_x
            box_y0 = H - 102
            draw.rectangle((box_x0, box_y0, box_x0 + sw + pad_x * 2, box_y0 + 64), fill=(4, 9, 7, 205), outline=(*border, 190), width=2)
            draw.text(((W - sw) // 2 + 2, box_y0 + 10), sub_text, font=f_cap, fill=(0, 0, 0, 220))
            draw.text(((W - sw) // 2, box_y0 + 8), sub_text, font=f_cap, fill=WHITE)

            # Fast snappy mouse cursor (skip on boot intro)
            if sc.get("type") != "boot":
                click_age = t_local - (dur * click_p)
                if p <= ms:
                    move_u = 0.0
                elif p >= click_p:
                    move_u = 1.0
                else:
                    move_u = ease_in_out((p - ms) / max(0.05, click_p - ms))
                cx = int((sx + (ex - sx) * move_u) * W)
                cy = int((sy + (ey - sy) * move_u) * H)
                draw_mouse_cursor(draw, cx, cy, click_age, border)

            proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed with code {proc.returncode}")
    print(f"DONE! Saved 1920x1080 landscape trailer to: {OUT_MP4}")


if __name__ == "__main__":
    main()

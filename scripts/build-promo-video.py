import math
import os
import struct
import subprocess
import wave
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = r"C:\Users\yongf\.gemini\antigravity\scratch\shangan-action"
ASSETS = os.path.join(ROOT, "public", "assets")
WORK = os.path.join(ROOT, "promo_build_v2")
os.makedirs(WORK, exist_ok=True)

OUT_MP4 = os.path.join(ROOT, "quanneng-xingtu-promo-v4.mp4")

SHOT_LOBBY = r"C:\Users\yongf\.gemini\antigravity\brain\c58a3f90-ba2e-472e-8776-c50e2ab69883\browser_sandbox\screenshots\step_4_shot_1.png"
SHOT_DEPLOY = r"C:\Users\yongf\.gemini\antigravity\brain\684ad5f7-6711-472b-be5a-65ce7b9a0629\browser_sandbox\screenshots\step_6_shot_1.png"
SHOT_COMBAT = r"C:\Users\yongf\.gemini\antigravity\brain\684ad5f7-6711-472b-be5a-65ce7b9a0629\browser_sandbox\screenshots\step_10_shot_1.png"
SHOT_OPERATORS = r"C:\Users\yongf\.gemini\antigravity\brain\dcfbd71e-5f8f-4641-98f9-56453524b557\browser_sandbox\screenshots\step_6_shot_1_operators.png"
SHOT_STASH = r"C:\Users\yongf\.gemini\antigravity\brain\dcfbd71e-5f8f-4641-98f9-56453524b557\browser_sandbox\screenshots\step_8_shot_1_stash_black_market.png"
SHOT_VAULT = r"C:\Users\yongf\.gemini\antigravity\brain\dcfbd71e-5f8f-4641-98f9-56453524b557\browser_sandbox\screenshots\step_10_shot_1_question_vault.png"

FONT_BOLD = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msyh.ttc"

W, H = 1080, 1920
FPS = 30

GREEN = (34, 255, 102)
AMBER = (245, 176, 65)
RED = (255, 59, 78)
BLUE = (56, 189, 248)
PURPLE = (192, 132, 252)
WHITE = (242, 248, 245)
DARK = (7, 11, 9)

# Normalized target coordinates inside the 1280x720 app screenshot (0..1, 0..1)
SCENES = [
    {
        "id": "s1_lobby",
        "text": "刷公考题太枯燥？试试全能星途径！一屏战术大厅，每日打卡、任务、在线热更新全集成，点出击配装直接开战！",
        "caption": "一屏式战术大厅 · 打卡任务全集成",
        "sub": "每日打卡领小星币 · 每日战备任务 · 实时数据看板",
        "tag": "FEATURE 01 // 大厅",
        "label": "实机演示 · 行动基地大厅",
        "border": GREEN,
        "shot": SHOT_LOBBY,
        "cursor_start": (0.28, 0.36),
        "cursor_end": (0.80, 0.44),
        "move_start_p": 0.42,
        "click_p": 0.58,
    },
    {
        "id": "s2_deploy",
        "text": "零号大坝、长弓溪谷、航天基地三大战区任选！内置一千八百三十道真题八大专项一屏切换，配好防弹板直接空降！",
        "caption": "三大战区 · 1,830 题一屏自由配装",
        "sub": "8大专项题库 + 错题清剿 · 防弹插板/安全箱随心搭",
        "tag": "FEATURE 02 // 配装",
        "label": "实机演示 · 出击配装界面",
        "border": AMBER,
        "shot": SHOT_DEPLOY,
        "cursor_start": (0.34, 0.32),
        "cursor_end": (0.80, 0.45),
        "move_start_p": 0.44,
        "click_p": 0.60,
    },
    {
        "id": "s3_combat",
        "text": "真实公考搜打撤实战！答对开箱摸大红，三连击火力全开，每五题博弈撤离，答错秒收错题本并附详细解析！",
        "caption": "核心玩法 · 真实公考搜打撤",
        "sub": "答题开箱摸大红 · 3连击火力全开 · 撤离博弈",
        "tag": "FEATURE 03 // 实战",
        "label": "实机演示 · 搜打撤交火实战",
        "border": RED,
        "shot": SHOT_COMBAT,
        "cursor_start": (0.48, 0.46),
        "cursor_end": (0.84, 0.76),
        "move_start_p": 0.40,
        "click_p": 0.56,
    },
    {
        "id": "s4_operators",
        "text": "六位特战干员自带被动与主动技能！双项排除、时间冻结、护甲急救，连击充能一键逆转，点确认直接切换出战！",
        "caption": "6 位特战干员 · 专属主动战术技能",
        "sub": "双项排除 · 时间冻结 · 护甲急救 · 一键确认切换",
        "tag": "FEATURE 04 // 干员",
        "label": "实机演示 · 特战干员系统",
        "border": BLUE,
        "shot": SHOT_OPERATORS,
        "cursor_start": (0.20, 0.36),
        "cursor_end": (0.80, 0.66),
        "move_start_p": 0.42,
        "click_p": 0.58,
    },
    {
        "id": "s5_stash",
        "text": "带出的大红战利品可永久陈列，也能在黑市换小星币买防弹插板和安全箱扩容卡，越刷越上头！",
        "caption": "战利品陈列馆 · 战术黑市补给",
        "sub": "大红藏品收藏 · 一键变现小星币 · 采购高级装备",
        "tag": "FEATURE 05 // 黑市",
        "label": "实机演示 · 战利品仓与黑市",
        "border": AMBER,
        "shot": SHOT_STASH,
        "cursor_start": (0.36, 0.40),
        "cursor_end": (0.76, 0.34),
        "move_start_p": 0.40,
        "click_p": 0.56,
    },
    {
        "id": "s6_vault_cta",
        "text": "题库仓库支持全量搜索、错题本、收藏，还能一键导入专属题库！安卓和网页双端免费畅玩，支持在线热更新与意见反馈，快来体验全能星途径吧！",
        "caption": "1,830 题库检索 · 支持自定义导入",
        "sub": "安卓 APK & 网页双端免费畅玩 · 支持在线热更新",
        "tag": "FEATURE 06 // 题库",
        "label": "实机演示 · 1,830 题库仓库",
        "border": PURPLE,
        "shot": SHOT_VAULT,
        "cursor_start": (0.46, 0.32),
        "cursor_end": (0.85, 0.13),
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
    bpm = 124.0
    beat_sec = 60.0 / bpm
    bass_notes = [55.0, 55.0, 65.41, 49.0]

    buf = bytearray()
    for i in range(n_samples):
        t = i / sr
        beat_idx = int(t / beat_sec)
        beat_phase = (t % beat_sec) / beat_sec
        bar_idx = (beat_idx // 4) % len(bass_notes)
        f_bass = bass_notes[bar_idx]

        # Subtle modern tech/tactical groove
        sub_phase = (t % (beat_sec / 2)) / (beat_sec / 2)
        bass = math.sin(2 * math.pi * f_bass * t) * math.exp(-sub_phase * 4.2) * 0.26
        kick = math.sin(2 * math.pi * (110.0 * math.exp(-beat_phase * 18.0) + 42.0) * beat_phase * beat_sec) * math.exp(-beat_phase * 15.0) * 0.30
        hat_phase = ((t + beat_sec / 2) % beat_sec) / beat_sec
        hat = (math.sin(t * 9876.5) * math.sin(t * 4321.1)) * math.exp(-hat_phase * 35.0) * 0.05

        # Scene cut whoosh/thump
        impact = 0.0
        for ct in cut_times:
            dt = t - ct
            if 0.0 <= dt < 0.35:
                impact += math.sin(2 * math.pi * (90.0 * math.exp(-dt * 7.0) + 34.0) * dt) * math.exp(-dt * 6.0) * 0.35

        # Crisp mechanical mouse-click SFX at exact cursor click timestamps!
        click_sfx = 0.0
        for clt in click_times:
            dt = t - clt
            if 0.0 <= dt < 0.08:
                click_sfx += math.sin(2 * math.pi * 1450.0 * dt) * math.exp(-dt * 75.0) * 0.65
                click_sfx += math.sin(2 * math.pi * 620.0 * dt) * math.exp(-dt * 55.0) * 0.45

        val = bass + kick + hat + impact + click_sfx
        if t < 0.3:
            val *= t / 0.3
        if t > total_sec - 0.6:
            val *= max(0.0, (total_sec - t) / 0.6)

        sample = max(-32767, min(32767, int(val * 32767 * 0.85)))
        buf += struct.pack("<h", sample)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf)
    print(f"Synthesized BGM + Click SFX: {total_sec:.2f}s")


def draw_centered(draw: ImageDraw.ImageDraw, text: str, y: int, f: ImageFont.FreeTypeFont, color, shadow=True):
    bbox = draw.textbbox((0, 0), text, font=f)
    tw = bbox[2] - bbox[0]
    x = (W - tw) // 2
    if shadow:
        draw.text((x + 3, y + 3), text, font=f, fill=(0, 0, 0, 220))
    draw.text((x, y), text, font=f, fill=color)


def draw_mouse_cursor(draw: ImageDraw.ImageDraw, x: int, y: int, click_age: float, accent):
    # Click ripple rings
    if 0.0 <= click_age < 0.45:
        rp = click_age / 0.45
        r1 = int(12 + 74 * rp)
        r2 = int(6 + 48 * rp)
        alpha = int(245 * (1.0 - rp))
        draw.ellipse((x - r1, y - r1, x + r1, y + r1), outline=(*accent, alpha), width=5)
        draw.ellipse((x - r2, y - r2, x + r2, y + r2), outline=(255, 255, 255, alpha), width=3)
        # Brief glow dot at click center
        if click_age < 0.14:
            draw.ellipse((x - 16, y - 16, x + 16, y + 16), fill=(*accent, 140))

    # Press scale feedback
    scale = 0.84 if 0.0 <= click_age < 0.12 else 1.0
    pts = [
        (0, 0),
        (0, 44),
        (11, 34),
        (19, 50),
        (27, 46),
        (19, 30),
        (33, 30),
    ]
    poly = [(int(x + px * scale), int(y + py * scale)) for px, py in pts]
    shadow_poly = [(px + 3, py + 4) for px, py in poly]
    draw.polygon(shadow_poly, fill=(0, 0, 0, 180))
    draw.polygon(poly, fill=(255, 255, 255, 255), outline=(8, 16, 12, 255), width=3)


def draw_hud_chrome(frame: Image.Image, caption: str, sub: str, tag: str, t_global: float, show_cta_pill: bool = False):
    draw = ImageDraw.Draw(frame, "RGBA")
    # Top brand header
    draw.rectangle((42, 82, W - 42, 150), fill=(8, 15, 12, 225), outline=(34, 255, 102, 180), width=2)
    draw.polygon([(76, 94), (98, 134), (54, 134)], outline=GREEN, fill=(34, 255, 102, 70))
    draw.text((114, 96), "全能星途径 // 公考搜打撤", font=font(30, True), fill=WHITE)
    draw.text((W - 320, 101), tag, font=font(24, True), fill=GREEN)

    # Top feature headline banner
    draw_centered(draw, "实机功能演示", 215, font(34, True), GREEN)
    draw_centered(draw, caption, 266, font(58, True), WHITE)

    # Bottom Douyin-safe feature callout card
    y_box = H - 430
    draw.rectangle((42, y_box, W - 42, y_box + 175), fill=(7, 13, 10, 232), outline=(34, 255, 102, 195), width=3)
    draw.rectangle((42, y_box, 58, y_box + 175), fill=GREEN)
    if show_cta_pill:
        cta_col = GREEN if int(t_global * 4) % 2 == 0 else (72, 255, 130)
        draw.rectangle((120, y_box + 18, W - 120, y_box + 94), fill=cta_col)
        draw_centered(draw, "全能星途径 · 安卓 & 网页双端畅玩", y_box + 34, font(38, True), (5, 14, 8), shadow=False)
        draw_centered(draw, "支持在线热更新 · 内置 1,830 道真题 · 欢迎反馈建议", y_box + 114, font(29, False), WHITE)
    else:
        draw_centered(draw, caption, y_box + 28, font(46, True), GREEN)
        draw_centered(draw, sub, y_box + 104, font(30, False), WHITE)

    draw_centered(draw, "全能星途径 v2.6 · 安卓横屏全屏 / 网页双端同步", H - 205, font(25, True), (170, 210, 188, 210))


def main():
    vo_files, durations = generate_voiceovers()
    total_sec = sum(durations)

    # Concatenate voiceovers with exact scene padding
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
            "[0:a]volume=1.22[v];[1:a]volume=0.26[b];[v][b]amix=inputs=2:duration=first:dropout_transition=2[m]",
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

    # Pre-build dark blurred tactical background once for blazing fast rendering
    bunker = Image.open(os.path.join(ASSETS, "backgrounds", "bg-lobby-hero.jpg")).convert("RGB")
    scale = max(W / bunker.width, H / bunker.height) * 1.1
    bw, bh = int(bunker.width * scale), int(bunker.height * scale)
    bg_base = bunker.resize((bw, bh), Image.Resampling.BILINEAR).crop(((bw - W) // 2, (bh - H) // 2, (bw + W) // 2, (bh + H) // 2))
    bg_base = Image.blend(bg_base.filter(ImageFilter.GaussianBlur(12)), Image.new("RGB", (W, H), DARK), 0.62)

    # Pre-scale all 6 real UI screenshots to crisp 996x560 inside phone bezel
    FRAME_W, FRAME_H = 996, 560
    FRAME_X = (W - FRAME_W) // 2
    FRAME_Y = 640
    shots = {sc["id"]: Image.open(sc["shot"]).convert("RGB").resize((FRAME_W, FRAME_H), Image.Resampling.LANCZOS) for sc in SCENES}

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

    t_global = 0.0
    for s_idx, (sc, dur) in enumerate(zip(SCENES, durations)):
        n_frames = int(round(dur * FPS))
        shot_img = shots[sc["id"]]
        sx, sy = sc["cursor_start"]
        ex, ey = sc["cursor_end"]
        click_p = sc["click_p"]
        border = sc["border"]

        for f_idx in range(n_frames):
            p = f_idx / max(1, n_frames - 1)
            t_local = p * dur
            t_global += 1.0 / FPS

            frame = bg_base.copy()
            draw = ImageDraw.Draw(frame, "RGBA")

            # Subtle floating vertical drift on the framed real app screen
            fy = FRAME_Y + int(math.sin(t_global * 2.0) * 6)

            # Glowing Tactical Bezel around real UI screenshot
            draw.rectangle((FRAME_X - 12, fy - 12, FRAME_X + FRAME_W + 12, fy + FRAME_H + 12), fill=(6, 12, 9, 240), outline=border, width=4)
            frame.paste(shot_img, (FRAME_X, fy))

            # Top-left bezel label pill
            draw.rectangle((FRAME_X, fy - 52, FRAME_X + 390, fy - 8), fill=border)
            draw.text((FRAME_X + 14, fy - 46), sc["label"], font=font(26, True), fill=(5, 10, 8))

            # Click flash feedback right on the screen when clicked!
            click_age = t_local - (dur * click_p)
            if 0.0 <= click_age < 0.16:
                flash_alpha = int(55 * (1.0 - click_age / 0.16))
                draw.rectangle((FRAME_X, fy, FRAME_X + FRAME_W, fy + FRAME_H), fill=(*border, flash_alpha))

            # Animated Mouse Cursor snapping swiftly (~0.45s) to the target button & clicking!
            ms = sc["move_start_p"]
            if p <= ms:
                move_u = 0.0
            elif p >= click_p:
                move_u = 1.0
            else:
                move_u = ease_in_out((p - ms) / max(0.05, click_p - ms))
            cx = int(FRAME_X + (sx + (ex - sx) * move_u) * FRAME_W)
            cy = int(fy + (sy + (ey - sy) * move_u) * FRAME_H)
            draw_mouse_cursor(draw, cx, cy, click_age, border)

            # Bottom progress indicator pill (Scene 1/6 .. 6/6)
            for dot_i in range(len(SCENES)):
                dx = W // 2 - (len(SCENES) * 28) // 2 + dot_i * 28
                dy = fy + FRAME_H + 42
                draw.ellipse((dx, dy, dx + 14, dy + 14), fill=GREEN if dot_i == s_idx else (60, 80, 70, 180))

            draw_hud_chrome(frame, sc["caption"], sc["sub"], sc["tag"], t_global, show_cta_pill=(s_idx == len(SCENES) - 1))
            proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed with code {proc.returncode}")
    print(f"DONE! Saved v2 trailer to: {OUT_MP4}")


if __name__ == "__main__":
    main()

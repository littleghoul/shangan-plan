import asyncio
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "voice"

# (relative_path, voice, rate, pitch, text)
VOICE_LINES = [
    # Tactical HQ (晓晓 · 冷静自然女声)
    ("hq/deploy_dam.mp3", "zh-CN-XiaoxiaoNeural", "+4%", "+0Hz", "已抵达零号大坝，保持节奏，准备接敌。"),
    ("hq/deploy_valley.mp3", "zh-CN-XiaoxiaoNeural", "+4%", "+0Hz", "进入长弓溪谷机密区，倒计时收紧，注意审题。"),
    ("hq/deploy_space.mp3", "zh-CN-XiaoxiaoNeural", "+4%", "+0Hz", "警告，已空降航天基地绝密区，高危高回报，稳住护甲。"),
    ("hq/low_armor.mp3", "zh-CN-XiaoxiaoNeural", "+6%", "+0Hz", "警告，护甲即将击穿，建议动用技能或及时撤离。"),
    ("hq/loot_gold.mp3", "zh-CN-XiaoxiaoNeural", "+5%", "+0Hz", "扫描到高价值金色物资，已存入背包。"),
    ("hq/loot_red.mp3", "zh-CN-XiaoxiaoNeural", "+6%", "+1Hz", "发现绝密大红！立即锁定安全箱！"),
    ("hq/extract_ready.mp3", "zh-CN-XiaoxiaoNeural", "+3%", "+0Hz", "本波清剿完成，撤离点已开放，是否继续深入？"),
    ("hq/extract_ok.mp3", "zh-CN-XiaoxiaoNeural", "+3%", "+0Hz", "撤离直升机升空，全部物资安全带回基地。"),
    ("hq/mia.mp3", "zh-CN-XiaoxiaoNeural", "+0%", "-1Hz", "行动中止，安全箱物资已成功回收，复盘后再战。"),
    ("hq/airdrop_gold.mp3", "zh-CN-XiaoxiaoNeural", "+5%", "+0Hz", "空投信号锁定，高阶补给已到账。"),
    ("hq/airdrop_red.mp3", "zh-CN-XiaoxiaoNeural", "+6%", "+1Hz", "绝密红光！夜航限定主奖已入库！"),

    # OP-01 言羽 (晓伊 · 清脆利落女声)
    ("op-01/select.mp3", "zh-CN-XiaoyiNeural", "+6%", "+0Hz", "言羽就位，语境不会撒谎，出发吧。"),
    ("op-01/skill.mp3", "zh-CN-XiaoyiNeural", "+8%", "+0Hz", "干扰项已清除，看准剩下的！"),
    ("op-01/combo.mp3", "zh-CN-XiaoyiNeural", "+6%", "+0Hz", "语感完全锁定，继续推进。"),
    ("op-01/miss.mp3", "zh-CN-XiaoyiNeural", "+3%", "+0Hz", "别被第一印象骗了，重读题干。"),
    ("op-01/upgrade.mp3", "zh-CN-XiaoyiNeural", "+5%", "+0Hz", "语感更敏锐了，这波稳赢。"),

    # OP-01 言羽·夜航 限定皮肤专属
    ("skin_yanyu_nightflight/select.mp3", "zh-CN-XiaoyiNeural", "+2%", "-2Hz", "零号大坝夜航模式已切换，天亮前把分数全部带走。"),
    ("skin_yanyu_nightflight/skill.mp3", "zh-CN-XiaoyiNeural", "+5%", "-2Hz", "夜航信标锁定，两个伪目标已排除。"),
    ("skin_yanyu_nightflight/extract_ok.mp3", "zh-CN-XiaoyiNeural", "+2%", "-2Hz", "夜航任务完成，曙光就在撤离点前。"),

    # OP-02 逻辑 (云健 · 沉稳硬朗男声)
    ("op-02/select.mp3", "zh-CN-YunjianNeural", "+4%", "+0Hz", "逻辑已上线，今天拆穿所有陷阱。"),
    ("op-02/skill.mp3", "zh-CN-YunjianNeural", "+5%", "+0Hz", "时间冻结！慢慢把关系拆透。"),
    ("op-02/combo.mp3", "zh-CN-YunjianNeural", "+6%", "+0Hz", "防线已破，连击不要停！"),
    ("op-02/miss.mp3", "zh-CN-YunjianNeural", "+2%", "+0Hz", "关系看偏了，记进错题本。"),
    ("op-02/upgrade.mp3", "zh-CN-YunjianNeural", "+4%", "+0Hz", "破甲效率提升，下一局更快。"),

    # OP-03 法正 (云扬 · 庄重播音男声)
    ("op-03/select.mp3", "zh-CN-YunyangNeural", "+2%", "-2Hz", "法正听令，法条即准星。"),
    ("op-03/skill.mp3", "zh-CN-YunyangNeural", "+4%", "-2Hz", "核心法条已解码，注意关键词。"),
    ("op-03/combo.mp3", "zh-CN-YunyangNeural", "+3%", "-2Hz", "精准裁决，节奏很稳。"),
    ("op-03/miss.mp3", "zh-CN-YunyangNeural", "+0%", "-2Hz", "法条细节不能含糊，看解析。"),
    ("op-03/upgrade.mp3", "zh-CN-YunyangNeural", "+2%", "-2Hz", "纪律护盾强化，放心往前冲。"),

    # OP-04 科星 (云希 · 明快青年男声)
    ("op-04/select.mp3", "zh-CN-YunxiNeural", "+8%", "+2Hz", "科星接入频道，高频扫描启动。"),
    ("op-04/skill.mp3", "zh-CN-YunxiNeural", "+10%", "+2Hz", "难题跳过！保住连击，继续冲！"),
    ("op-04/combo.mp3", "zh-CN-YunxiNeural", "+8%", "+2Hz", "算力拉满，火力全开！"),
    ("op-04/miss.mp3", "zh-CN-YunxiNeural", "+5%", "+2Hz", "小波动而已，校准一下继续。"),
    ("op-04/upgrade.mp3", "zh-CN-YunxiNeural", "+8%", "+2Hz", "核心超频完成，充能更快了。"),

    # OP-05 文墨 (晓晓 · 温润沉静女声)
    ("op-05/select.mp3", "zh-CN-XiaoxiaoNeural", "-2%", "-2Hz", "文墨报到，历史脉络早已在握。"),
    ("op-05/skill.mp3", "zh-CN-XiaoxiaoNeural", "+2%", "-2Hz", "典籍鉴宝启动，这题双倍收获！"),
    ("op-05/combo.mp3", "zh-CN-XiaoxiaoNeural", "+0%", "-2Hz", "思路如行云流水，漂亮。"),
    ("op-05/miss.mp3", "zh-CN-XiaoxiaoNeural", "-2%", "-2Hz", "这处典故记牢，考场绝不丢分。"),
    ("op-05/upgrade.mp3", "zh-CN-XiaoxiaoNeural", "+0%", "-2Hz", "鉴宝眼光更准，好东西跑不掉。"),

    # OP-06 安澜 (晓晓 · 温柔明亮女声)
    ("op-06/select.mp3", "zh-CN-XiaoxiaoNeural", "-4%", "+3Hz", "安澜在，稳扎稳打，带你安全上岸。"),
    ("op-06/skill.mp3", "zh-CN-XiaoxiaoNeural", "-1%", "+3Hz", "护甲已修复，别慌，时间还够。"),
    ("op-06/combo.mp3", "zh-CN-XiaoxiaoNeural", "-2%", "+3Hz", "状态非常好，保持这个节奏。"),
    ("op-06/miss.mp3", "zh-CN-XiaoxiaoNeural", "-4%", "+3Hz", "没关系，护甲我来补，先复盘。"),
    ("op-06/upgrade.mp3", "zh-CN-XiaoxiaoNeural", "-2%", "+3Hz", "后勤全面升级，安心向前吧。"),
]


async def synth_one(sem: asyncio.Semaphore, rel_path: str, voice: str, rate: str, pitch: str, text: str):
    async with sem:
        dest = OUT_DIR / rel_path
        dest.parent.mkdir(parents=True, exist_ok=True)
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
        await comm.save(str(dest))


async def main():
    sem = asyncio.Semaphore(5)
    await asyncio.gather(*(synth_one(sem, *item) for item in VOICE_LINES))
    total_bytes = sum((OUT_DIR / item[0]).stat().st_size for item in VOICE_LINES)
    print(f"Generated {len(VOICE_LINES)} voice clips in {OUT_DIR} ({total_bytes / 1024:.1f} KB)")


if __name__ == "__main__":
    asyncio.run(main())

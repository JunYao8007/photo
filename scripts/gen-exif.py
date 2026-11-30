#!/usr/bin/env python3
"""从照片的 EXIF 生成 js/exif-data.js（macOS  mdls / sips）。

新增照片后重新运行：python3 scripts/gen-exif.py
"""

import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.join(ROOT, "photos")
OUTPUT = os.path.join(ROOT, "js", "exif-data.js")

METERING = {
    1: "平均测光",
    2: "中央重点测光",
    3: "点测光",
    4: "多点测光",
    5: "矩阵测光",
    6: "局部测光",
    255: "其他",
}
PROGRAM = {
    1: "手动",
    2: "正常",
    3: "光圈优先",
    4: "快门优先",
    5: "创意",
    6: "运动",
    7: "人像",
    8: "风景",
}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout


def parse_mdls(path):
    data = {}
    for line in run(["mdls", path]).splitlines():
        if " = " not in line:
            continue
        key, value = line.split(" = ", 1)
        value = value.strip().strip('"')
        if value and value != "(null)":
            data[key.strip()] = value
    return data


def parse_sips(path):
    data = {}
    for line in run(["sips", "-g", "all", path]).splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            data[key.strip()] = value.strip()
    return data


def code(value, mapping):
    try:
        return mapping.get(int(float(value)), "")
    except (TypeError, ValueError):
        return ""


def number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def exposure(value):
    seconds = number(value)
    if not seconds:
        return ""
    if seconds >= 1:
        return f"{round(seconds, 1)} 秒"
    denominator = round(1 / seconds)
    return "1/" + format(denominator, ",")


def extract(path):
    md = parse_mdls(path)
    sp = parse_sips(path)

    def pick(*keys):
        for key in keys:
            if md.get(key):
                return md[key]
        return ""

    focal = number(pick("kMDItemFocalLength"))
    aperture = number(pick("kMDItemFNumber"))

    return {
        "date": pick("kMDItemContentCreationDate")[:10],
        "make": pick("kMDItemAcquisitionMake") or sp.get("make", ""),
        "model": pick("kMDItemAcquisitionModel") or sp.get("model", ""),
        "colorSpace": pick("kMDItemColorSpace") or sp.get("space", ""),
        "profile": pick("kMDItemProfileName") or sp.get("profile", ""),
        "focalLength": f"{round(focal, 2):g} 毫米" if focal else "",
        "alpha": "是" if (md.get("kMDItemHasAlphaChannel") == "1" or sp.get("hasAlpha") == "yes") else "否",
        "redEye": "是" if md.get("kMDItemRedEyeOnOff") == "1" else "否",
        "metering": code(md.get("kMDItemMeteringMode"), METERING),
        "aperture": f"f/{round(aperture, 2):g}" if aperture else "",
        "exposureProgram": code(md.get("kMDItemExposureProgram"), PROGRAM),
        "exposureTime": exposure(md.get("kMDItemExposureTimeSeconds")),
    }


def main():
    result = {}
    for name in sorted(os.listdir(PHOTOS)):
        if name.lower().startswith("avatar."):
            continue
        if not re.search(r"\.(jpe?g|png|heic|heif)$", name, re.I):
            continue
        result[name] = extract(os.path.join(PHOTOS, name))

    body = json.dumps(result, ensure_ascii=False, indent=2)
    with open(OUTPUT, "w", encoding="utf-8") as f:
        f.write("/* 由 scripts/gen-exif.py 从照片元数据生成，新增照片后重新运行 */\n")
        f.write("const EXIF_DATA = " + body + "\n")

    print(f"已写入 {OUTPUT}（{len(result)} 张照片）")


if __name__ == "__main__":
    main()

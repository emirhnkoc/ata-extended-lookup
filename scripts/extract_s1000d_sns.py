"""Extract authoritative S1000D Issue 7 SNS (System, Subsystem, Title, Definition)
from Chapters 8.2.1 (Generic) and 8.2.5 (Air vehicle, engines and equipment).

Usage:
    python scripts/extract_s1000d_sns.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import fitz

PDF_PATH = Path(r"C:\Users\codespy\Desktop\s1000d\S1000D Issue 7.pdf")
OUTPUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "s1000d-sns.json"

# 1-indexed page ranges in S1000D Issue 7.pdf
SOURCE_RANGES: list[tuple[str, int, int]] = [
    ("8.2.1", 3255, 3266),  # Generic SNS Tables 3..16
    ("8.2.5", 3363, 3418),  # AVEE SNS Tables 3..82
]

MILITARY_ONLY_SYSTEMS = {"39", "40", "43", "48", "90", "92", "93", "94", "95", "96", "97", "99"}
MIXED_SYSTEMS = {"42", "46"}

VARIANT_METADATA: dict[tuple[str, int], dict[str, str]] = {
    # (system_code, occurrence_index_in_pdf)
    ("42", 0): {"id": "42-attack", "label": "Attack Functions", "scope": "military"},
    ("42", 1): {"id": "42-ima", "label": "Integrated Modular Avionics", "scope": "civil"},
    ("46", 0): {"id": "46-display", "label": "Integration & Display", "scope": "military"},
    ("46", 1): {"id": "46-info", "label": "Information System", "scope": "civil"},
    ("72", 0): {"id": "72-general", "label": "General", "scope": "civil"},
    ("72", 1): {"id": "72-turbine", "label": "Turbine / Turboprop", "scope": "civil"},
    ("72", 2): {"id": "72-reciprocating", "label": "Reciprocating", "scope": "civil"},
    ("72", 3): {"id": "72-electric", "label": "Electric", "scope": "civil"},
}

FOOTER_PATTERNS = (
    re.compile(r"^S1000D-B6865"),
    re.compile(r"^S1000D-A-"),
    re.compile(r"^Applicable to:"),
    re.compile(r"^Chap\s*8\.2\."),
    re.compile(r"^\d{4}-\d{2}-\d{2}$"),
    re.compile(r"^Page\s+\d+$"),
)

TABLE_CAPTION_RE = re.compile(
    r"^Table\s+(\d+)\s+System\s+(\d{2})\s*[-–]\s*(.+?)(?:\s+[—–-]\s*Continued)?$"
)
SECTION_HEADING_RE = re.compile(r"^2\.1(?:\.\d+)?\b")
SUB_CODE_RE = re.compile(r"^-\d{2}(?:\s+thru\s+-\d{2})?(?:\s+and\s+-\d{2}(?:\s+thru\s+-\d{2})?)?$")


def get_group(num: int) -> str:
    if num <= 18:
        return "general"
    if num <= 49:
        return "airframe"
    if num <= 57:
        return "structures"
    if num <= 68:
        return "propeller-rotor"
    if num <= 87:
        return "powerplant"
    return "tactical"


def is_footer_or_header(text: str, y0: float) -> bool:
    if y0 < 55 or y0 > 745:
        return True
    return any(p.match(text) for p in FOOTER_PATTERNS)


def join_wrapped_lines(lines: list[str]) -> str:
    out = ""
    for part in lines:
        part = part.strip()
        if not part:
            continue
        if not out:
            out = part
        elif out.endswith("/") or (out.endswith("-") and len(out) >= 2 and out[-2].isalpha()):
            out += part
        else:
            out += " " + part
    return re.sub(r"\s+", " ", out).strip()


def group_words_into_lines(words: list[tuple[Any, ...]]) -> list[tuple[float, list[tuple[float, float, str]]]]:
    """Group PyMuPDF word tuples into horizontal lines sorted top-to-bottom, left-to-right."""
    # Filter header/footer margin words early by y0
    sorted_words = sorted(words, key=lambda w: (round(w[1], 1), w[0]))
    lines: list[tuple[float, list[tuple[float, float, str]]]] = []
    for w in sorted_words:
        x0, y0, x1, _y1, text = float(w[0]), float(w[1]), float(w[2]), float(w[3]), str(w[4])
        if not text.strip():
            continue
        if lines and abs(y0 - lines[-1][0]) <= 3.5:
            lines[-1][1].append((x0, x1, text))
        else:
            lines.append((y0, [(x0, x1, text)]))

    for _, line_words in lines:
        line_words.sort(key=lambda item: item[0])
    return lines


def detect_column_bounds(line_words: list[tuple[float, float, str]]) -> tuple[float, float, float] | None:
    """Detect column x-boundaries from a 'System Subsystem Title Definition' header line."""
    by_text = {t: x0 for x0, _x1, t in line_words}
    if {"System", "Subsystem", "Title", "Definition"}.issubset(by_text.keys()):
        return (
            by_text["Subsystem"] - 4.0,
            by_text["Title"] - 4.0,
            by_text["Definition"] - 4.0,
        )
    return None


def split_line_into_columns(
    line_words: list[tuple[float, float, str]],
    bounds: tuple[float, float, float],
) -> tuple[str, str, str, str]:
    sys_max, sub_max, title_max = bounds
    c_sys: list[str] = []
    c_sub: list[str] = []
    c_title: list[str] = []
    c_def: list[str] = []

    for x0, _x1, text in line_words:
        if x0 < sys_max:
            c_sys.append(text)
        elif x0 < sub_max:
            c_sub.append(text)
        elif x0 < title_max:
            c_title.append(text)
        else:
            c_def.append(text)

    return (
        " ".join(c_sys).strip(),
        " ".join(c_sub).strip(),
        " ".join(c_title).strip(),
        " ".join(c_def).strip(),
    )


def extract_tables(doc: fitz.Document) -> list[dict[str, Any]]:
    raw_tables: list[dict[str, Any]] = []
    current_table: dict[str, Any] | None = None
    active_bounds: tuple[float, float, float] | None = None
    in_table_body = False
    in_note_block = False
    current_row: dict[str, Any] | None = None

    def flush_row() -> None:
        nonlocal current_row
        if current_row is not None and current_table is not None:
            current_table["rows"].append(
                {
                    "sys": current_row["sys"],
                    "sub": re.sub(r"\s+", " ", " ".join(current_row["sub_parts"])).strip(),
                    "title": join_wrapped_lines(current_row["title_parts"]),
                    "definition": join_wrapped_lines(current_row["def_parts"]),
                }
            )
            current_row = None

    for source_chap, start_page, end_page in SOURCE_RANGES:
        for p_num in range(start_page - 1, end_page):
            page = doc[p_num]
            lines = group_words_into_lines(page.get_text("words"))

            for y0, line_words in lines:
                full_text = " ".join(w[2] for w in line_words).strip()
                if not full_text or is_footer_or_header(full_text, y0):
                    continue

                # Check section heading (2.1.x) or Note outside/between tables
                if SECTION_HEADING_RE.match(full_text):
                    flush_row()
                    in_table_body = False
                    in_note_block = False
                    continue

                if full_text == "Note":
                    flush_row()
                    in_table_body = False
                    in_note_block = True
                    continue

                # Check table caption (new table or continued table)
                m_cap = TABLE_CAPTION_RE.match(full_text)
                if m_cap:
                    table_no = int(m_cap.group(1))
                    sys_code = m_cap.group(2)
                    cap_title = m_cap.group(3).strip()
                    is_continued = "Continued" in full_text
                    in_note_block = False

                    if (
                        current_table is not None
                        and is_continued
                        and current_table["tableNo"] == table_no
                        and current_table["systemCode"] == sys_code
                    ):
                        # Same table continuing on a new page; keep current_row open!
                        in_table_body = False
                    else:
                        flush_row()
                        current_table = {
                            "sourceChapter": source_chap,
                            "tableNo": table_no,
                            "systemCode": sys_code,
                            "captionTitle": cap_title,
                            "rows": [],
                        }
                        raw_tables.append(current_table)
                        in_table_body = False
                    continue

                if in_note_block:
                    continue

                # Check column header line
                bounds = detect_column_bounds(line_words)
                if bounds is not None:
                    active_bounds = bounds
                    in_table_body = True
                    continue

                if not in_table_body or active_bounds is None or current_table is None:
                    continue

                # Ignore wrapped table caption lines before the column header
                if full_text.startswith("Continued") or (
                    full_text.endswith("— Continued") and len(full_text) < 80
                ):
                    continue

                sys_txt, sub_txt, title_txt, def_txt = split_line_into_columns(line_words, active_bounds)

                # Detect whether this line starts a new system row or subsystem row
                has_sys_code = bool(re.match(r"^\d{2}$", sys_txt))
                prev_sub_tail = current_row["sub_parts"][-1] if (current_row and current_row["sub_parts"]) else ""
                is_sub_continuation = (
                    current_row is not None
                    and current_row["kind"] == "sub"
                    and bool(sub_txt)
                    and not (has_sys_code and not sub_txt.startswith("-"))
                    and (
                        sub_txt == "and"
                        or prev_sub_tail.endswith("thru")
                        or prev_sub_tail == "and"
                    )
                )
                is_new_sub = bool(sub_txt.startswith("-")) and not is_sub_continuation
                is_new_sys = has_sys_code and not is_new_sub

                if is_new_sys:
                    flush_row()
                    current_row = {
                        "kind": "sys",
                        "sys": sys_txt,
                        "sub_parts": [sub_txt] if sub_txt else [],
                        "title_parts": [title_txt] if title_txt else [],
                        "def_parts": [def_txt] if def_txt else [],
                    }
                elif is_new_sub:
                    flush_row()
                    current_row = {
                        "kind": "sub",
                        "sys": "",
                        "sub_parts": [sub_txt],
                        "title_parts": [title_txt] if title_txt else [],
                        "def_parts": [def_txt] if def_txt else [],
                    }
                elif current_row is not None:
                    if is_sub_continuation:
                        current_row["sub_parts"].append(sub_txt)
                    if title_txt:
                        current_row["title_parts"].append(title_txt)
                    if def_txt:
                        current_row["def_parts"].append(def_txt)

    flush_row()
    return raw_tables


def build_dataset(raw_tables: list[dict[str, Any]]) -> dict[str, Any]:
    # Track per-system occurrence index for multi-variant systems (42, 46, 72)
    occurrences: dict[str, int] = {}
    chapters_by_code: dict[str, dict[str, Any]] = {}

    for tbl in raw_tables:
        code = tbl["systemCode"]
        occ = occurrences.get(code, 0)
        occurrences[code] = occ + 1

        rows = tbl["rows"]
        sys_rows = [r for r in rows if r["sys"] == code]
        sub_rows = [r for r in rows if r["sub"].startswith("-")]

        if len(sys_rows) != 1:
            raise AssertionError(
                f"Expected 1 system row for System {code} (table {tbl['tableNo']}), got {len(sys_rows)}"
            )

        sys_row = sys_rows[0]
        sys_title = sys_row["title"] or tbl["captionTitle"]
        sys_def = sys_row["definition"]

        subsystems = []
        for sr in sub_rows:
            sub_code = sr["sub"]
            if not SUB_CODE_RE.match(sub_code):
                raise AssertionError(f"Unexpected subsystem code format '{sub_code}' in System {code}")
            # Prefix subsystem code with 2-digit system code, e.g. "32-40" or "20-10 thru -90"
            prefixed_code = f"{code}{sub_code}"
            sub_title = sr["title"]
            if not sub_title and "standard practices" in sr["definition"].lower():
                sub_title = "Standard practices"
            subsystems.append(
                {
                    "code": prefixed_code,
                    "subCode": sub_code,
                    "title": sub_title,
                    "definition": sr["definition"],
                }
            )

        variant_meta = VARIANT_METADATA.get((code, occ))
        if variant_meta:
            v_id = variant_meta["id"]
            v_label = variant_meta["label"]
            v_scope = variant_meta["scope"]
        else:
            v_id = f"{code}-default"
            v_label = sys_title
            v_scope = "military" if code in MILITARY_ONLY_SYSTEMS else "civil"

        variant = {
            "id": v_id,
            "label": v_label,
            "title": sys_title,
            "definition": sys_def,
            "scope": v_scope,
            "subsystems": subsystems,
        }

        if code not in chapters_by_code:
            chapters_by_code[code] = {
                "code": code,
                "numericCode": int(code),
                "group": get_group(int(code)),
                "sourceChapter": tbl["sourceChapter"],
                "scope": v_scope,
                "variants": [variant],
            }
        else:
            chapters_by_code[code]["variants"].append(variant)

    # Post-process chapters: sort ascending, put civil variant first in mixed chapters
    chapters = sorted(chapters_by_code.values(), key=lambda c: c["numericCode"])
    for ch in chapters:
        if ch["code"] in MIXED_SYSTEMS:
            ch["scope"] = "mixed"
            ch["variants"].sort(key=lambda v: 0 if v["scope"] == "civil" else 1)
        elif ch["code"] in MILITARY_ONLY_SYSTEMS:
            ch["scope"] = "military"
        else:
            ch["scope"] = "civil"

    # Assertions & integrity checks
    assert len(chapters) == 89, f"Expected 89 unique chapters, got {len(chapters)}"
    total_variants = sum(len(c["variants"]) for c in chapters)
    assert total_variants == 94, f"Expected 94 total variants/tables, got {total_variants}"
    total_subsystems = sum(len(v["subsystems"]) for c in chapters for v in c["variants"])

    prev_num = -1
    forbidden_leaks = ("S1000D-B6865", "Applicable to:", "Chap 8.2.", "S1000D-A-")
    for ch in chapters:
        assert ch["numericCode"] > prev_num, f"Chapters not strictly ascending at {ch['code']}"
        prev_num = ch["numericCode"]
        for v in ch["variants"]:
            assert v["title"], f"Empty variant title in System {ch['code']}"
            for leak in forbidden_leaks:
                assert leak not in v["title"] and leak not in v["definition"], (
                    f"Footer leak '{leak}' in System {ch['code']}"
                )
            for s in v["subsystems"]:
                assert s["code"] and s["subCode"] and s["title"], (
                    f"Incomplete subsystem in System {ch['code']}: {s}"
                )
                for leak in forbidden_leaks:
                    assert leak not in s["title"] and leak not in s["definition"], (
                        f"Footer leak '{leak}' in {s['code']}"
                    )

    # Spot checks
    by_code = {c["code"]: c for c in chapters}
    assert len(by_code["42"]["variants"]) == 2
    assert by_code["42"]["variants"][0]["scope"] == "civil"
    assert len(by_code["46"]["variants"]) == 2
    assert by_code["46"]["variants"][0]["scope"] == "civil"
    assert len(by_code["72"]["variants"]) == 4
    assert "Propulsion battery" in by_code["87"]["variants"][0]["title"]

    return {
        "metadata": {
            "source": "S1000D Issue 7",
            "releaseDate": "2026-07-16",
            "sourceChapters": ["8.2.1", "8.2.5"],
            "chapterCount": len(chapters),
            "variantCount": total_variants,
            "subsystemCount": total_subsystems,
        },
        "chapters": chapters,
    }


def main() -> None:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"S1000D PDF not found at {PDF_PATH}")
    doc = fitz.open(PDF_PATH)
    raw_tables = extract_tables(doc)
    dataset = build_dataset(raw_tables)

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(dataset, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    meta = dataset["metadata"]
    civil_count = sum(1 for c in dataset["chapters"] if c["scope"] in ("civil", "mixed"))
    mil_count = sum(1 for c in dataset["chapters"] if c["scope"] in ("military", "mixed"))
    print(
        f"Extracted {meta['chapterCount']} chapters ({civil_count} civil/mixed, {mil_count} military/mixed), "
        f"{meta['variantCount']} variants, {meta['subsystemCount']} subsystems -> {OUTPUT_PATH}"
    )


if __name__ == "__main__":
    main()

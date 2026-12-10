#!/usr/bin/env python3
"""Import the end-of-chapter quizzes of the Hugging Face course (Apache-2.0) as EXTERNAL quiz sets.

Usage:  python tools/import_hf_course.py --course path/to/huggingface/course
        (git clone https://github.com/huggingface/course first)

Writes quizzes/hf_chN.json, one set per chapter. Questions keep the course's wording and answer keys;
they are not INFO 555 material. Attribution is in NOTICE.
"""
import argparse, glob, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "quizzes")
TITLES = {1: "Transformer models", 2: "Using Transformers", 3: "Fine-tuning a pretrained model", 4: "Sharing models and tokenizers",
          5: "The Datasets library", 6: "The Tokenizers library", 7: "Classical NLP tasks", 8: "How to ask for help",
          9: "Building and sharing demos", 10: "Curate high-quality datasets", 11: "Fine-tune large language models",
          12: "Build reasoning models"}


def bar(i, n, msg):
    sys.stdout.write(f"\r  [{'#' * int(24 * i / max(n, 1)):<24}] {i}/{n} {msg[:44]:<44}")
    sys.stdout.flush()


def clean(s):
    s = re.sub(r"<[^>]+>", "", s)
    return " ".join(html.unescape(s).replace('\\"', '"').replace("\\'", "'").split())


def match_bracket(s, i, open_ch, close_ch):
    depth, q, k = 0, None, i
    while k < len(s):
        c = s[k]
        if q:
            if c == "\\":
                k += 2; continue
            if c == q:
                q = None
        elif c in "\"'`":
            q = c
        elif c == open_ch:
            depth += 1
        elif c == close_ch:
            depth -= 1
            if depth == 0:
                return k + 1
        k += 1
    return -1


def objects(arr):
    out, k = [], 0
    while True:
        k = arr.find("{", k)
        if k < 0:
            return out
        e = match_bracket(arr, k, "{", "}")
        if e < 0:
            return out
        out.append(arr[k:e]); k = e


def parse_mdx(text):
    text = re.sub(r"^\s*\{[#:/](if|else)[^}]*\}\s*$", "", text, flags=re.M)
    qs, pos = [], 0
    while True:
        i = text.find("<Question", pos)
        if i < 0:
            return qs
        j = text.find("choices={[", i)
        if j < 0:
            return qs
        a = j + len("choices={")
        e = match_bracket(text, a, "[", "]")
        if e < 0:
            return qs
        arr, pos = text[a:e], e
        head = text.rfind("\n### ", 0, i)
        if head < 0:
            continue
        block = text[head + 5:i]
        title, _, body = block.partition("\n")
        title = clean(re.sub(r"^\d+\.\s*", "", title.strip()))
        code = "\n\n".join(c.strip("\n") for c in re.findall(r"```[a-z]*\n(.*?)```", body, re.S))
        body = clean(re.sub(r"```.*?```", " ", body, flags=re.S))
        opts, correct, expl = [], [], ""
        for o in objects(arr):
            m = re.search(r"text:\s*([\"'`])(.*?)(?<!\\)\1", o, re.S)
            if not m:
                continue
            opts.append(clean(m.group(2)))
            if re.search(r"\bcorrect:\s*true", o):
                correct.append(len(opts) - 1)
                x = re.search(r"explain:\s*([\"'`])(.*?)(?<!\\)\1", o, re.S)
                if x:
                    expl += clean(x.group(2)) + " "
        if 2 <= len(opts) <= 8 and correct:
            q = {"q": title + ((" " + body) if body else ""), "options": opts,
                 "type": "multi" if len(correct) > 1 else "mc",
                 "answer": correct if len(correct) > 1 else correct[0],
                 "explain": expl.strip() or "Answer key from the Hugging Face course quiz."}
            if code:
                q["code"] = code
            qs.append(q)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--course", required=True, help="path to a clone of github.com/huggingface/course")
    args = ap.parse_args()
    files = sorted(glob.glob(os.path.join(args.course, "chapters", "en", "chapter*", "*.mdx")))
    by_chap, seen = {}, set()
    for i, p in enumerate(files, 1):
        bar(i, len(files), os.path.relpath(p, args.course))
        t = open(p, encoding="utf-8").read()
        if "<Question" not in t:
            continue
        ch = int(re.search(r"chapter(\d+)", p).group(1))
        for q in parse_mdx(t):
            key = (q["q"][:200], tuple(q["options"]))
            if key in seen:                                   # PyTorch / TensorFlow duplicates
                continue
            seen.add(key)
            by_chap.setdefault(ch, []).append((os.path.relpath(p, args.course).replace(os.sep, "/"), q))
    print()
    total = 0
    for ch, items in sorted(by_chap.items()):
        qs = []
        for k, (src, q) in enumerate(items, 1):
            q = {"id": f"hf{ch}-{k:02d}", "section": f"HF ch{ch}", **q}
            qs.append(q)
        s = {"id": f"hf_ch{ch}", "title": f"HF course ch. {ch}: {TITLES.get(ch, '')}".rstrip(": "),
             "module": 5, "module_title": "Large Language Models", "group": "External practice - Hugging Face course quizzes (Apache-2.0, not INFO 555 material)",
             "origin": "external", "license": "Apache-2.0",
             "source": f"EXTERNAL - Hugging Face course quiz, chapter {ch} (github.com/huggingface/course). Not INFO 555 material.",
             "questions": qs}
        with open(os.path.join(OUT, f"hf_ch{ch}.json"), "w", encoding="utf-8") as f:
            json.dump(s, f, indent=1, ensure_ascii=False)
        total += len(qs)
        print(f"[hf] chapter {ch:>2}: {len(qs):>3} questions -> quizzes/hf_ch{ch}.json")
    print(f"[hf] {total} questions in {len(by_chap)} sets")


if __name__ == "__main__":
    main()

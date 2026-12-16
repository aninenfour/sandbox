#!/usr/bin/env python3
"""Append one row to the demo-day table in the Google Doc, in two guarded steps.

Step 1  python3 -I gdoc_row.py add-row DOC.json
        -> JSON args for Google Docs update_doc: insert an empty row below the last row of the
           last table, guarded by the doc's revisionId.
Step 2  read the doc again (read_doc), save it, then
        python3 -I gdoc_row.py fill-last DOC.json --data row.json
        -> JSON args for update_doc: text for each empty cell of the last row (inserted from the
           last cell to the first, so indexes stay valid), guarded by the new revisionId.

DOC.json is the read_doc result saved to a file. row.json is a JSON list of 7 strings:
[checked, verdict, story, post, links, reaction, why]. Doc: see config.json demo_doc_id.
"""
import argparse
import json
import sys


def load(path):
    with open(path, encoding="utf8") as f:
        d = json.load(f)
    if "tabs" in d:
        body = d["tabs"][0]["documentTab"]["body"]
        tab = d["tabs"][0]["tabProperties"]["tabId"]
    else:
        body, tab = d["body"], None
    tables = [e for e in body["content"] if "table" in e]
    if not tables:
        sys.exit("no table in doc")
    return d["revisionId"], tab, tables[-1]


def loc(idx, tab):
    l = {"index": idx}
    if tab:
        l["tabId"] = tab
    return l


def add_row(a):
    rev, tab, t = load(a.doc)
    last = len(t["table"]["tableRows"]) - 1
    req = {"insertTableRow": {"tableCellLocation": {"tableStartLocation": loc(t["startIndex"], tab),
                                                    "rowIndex": last, "columnIndex": 0},
                              "insertBelow": True}}
    print(json.dumps({"requests": [req], "writeControl": {"requiredRevisionId": rev}}))


def fill_last(a):
    rev, tab, t = load(a.doc)
    row = t["table"]["tableRows"][-1]
    data = json.load(open(a.data, encoding="utf8"))
    cells = row["tableCells"]
    if len(data) != len(cells):
        sys.exit(f"row has {len(cells)} cells, data has {len(data)}")
    reqs = []
    for cell, text in reversed(list(zip(cells, data))):
        para = cell["content"][0]
        existing = "".join(e.get("textRun", {}).get("content", "") for e in para["paragraph"]["elements"])
        if existing.strip():
            sys.exit("last row is not empty; run add-row first")
        if text:
            reqs.append({"insertText": {"location": loc(para["startIndex"], tab), "text": str(text)}})
    print(json.dumps({"requests": reqs, "writeControl": {"requiredRevisionId": rev}}, ensure_ascii=False))


ap = argparse.ArgumentParser()
sub = ap.add_subparsers(dest="cmd", required=True)
p1 = sub.add_parser("add-row"); p1.add_argument("doc"); p1.set_defaults(f=add_row)
p2 = sub.add_parser("fill-last"); p2.add_argument("doc"); p2.add_argument("--data", required=True)
p2.set_defaults(f=fill_last)
a = ap.parse_args()
a.f(a)

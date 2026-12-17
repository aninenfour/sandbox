#!/usr/bin/env python3
"""One update_doc call that inserts a row right under the header (newest first) and fills it.

No read needed: the header row of the demo doc always ends at HEADER_END (intro text and header
are never edited), so the new row's cells sit at fixed positions. If someone edits the intro or
header, re-measure HEADER_END with read_doc (the end index of tableRows[0]).

python3 -I gdoc_top.py row.json   -> JSON args for Google Docs update_doc
row.json = JSON list of 7 strings.
"""
import json, sys
TABLE_START, HEADER_END, TAB = 612, 726, "t.0"
data = json.load(open(sys.argv[1], encoding="utf8"))
assert len(data) == 7
u16 = lambda s: len(s.encode("utf-16-le")) // 2
reqs = [{"insertTableRow": {"tableCellLocation": {"tableStartLocation": {"index": TABLE_START, "tabId": TAB},
                                                   "rowIndex": 0, "columnIndex": 0}, "insertBelow": True}}]
first = HEADER_END + 2  # row start, cell start, then the cell's paragraph
for i in reversed(range(7)):
    if data[i]:
        reqs.append({"insertText": {"location": {"index": first + 2 * i, "tabId": TAB}, "text": data[i]}})
end = HEADER_END + 1 + sum(2 + u16(t) for t in data)
reqs.append({"updateTextStyle": {"range": {"startIndex": HEADER_END + 1, "endIndex": end, "tabId": TAB},
                                 "textStyle": {"bold": False, "fontSize": {"magnitude": 9, "unit": "PT"}},
                                 "fields": "bold,fontSize"}})
reqs.append({"updateTableRowStyle": {"tableStartLocation": {"index": TABLE_START, "tabId": TAB},
                                     "rowIndices": [1], "tableRowStyle": {"tableHeader": False},
                                     "fields": "tableHeader"}})
print(json.dumps({"requests": reqs}, ensure_ascii=False))

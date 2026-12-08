#!/usr/bin/env python3
import sys
sys.stdout.reconfigure(encoding='utf-8')
from docx import Document
import os

out = []

# Читаем основной документ ответов
doc = Document(r"C:\MainMalbara\Бгуир\Экзы\ОАиП\ЭКЗАМЕН ОАИП ОТВЕТЫ.docx")
out.append("=" * 70)
out.append("ЭКЗАМЕН ОАИП ОТВЕТЫ")
out.append("=" * 70)
for para in doc.paragraphs:
    t = para.text.strip()
    if t:
        out.append(t)

# Читаем тест образец
try:
    doc2 = Document(r"C:\MainMalbara\Бгуир\Экзы\ОАиП\Тест образец 1.doc")
    out.append("\n" + "=" * 70)
    out.append("ТЕСТ ОБРАЗЕЦ 1")
    out.append("=" * 70)
    for para in doc2.paragraphs:
        t = para.text.strip()
        if t:
            out.append(t)
except Exception as e:
    out.append(f"[Тест образец ошибка: {e}]")

# Читаем вопросы
try:
    doc3 = Document(r"C:\MainMalbara\Бгуир\Экзы\ОАиП\ОАиП_вопросы_к_экзамену_1_семестр.doc")
    out.append("\n" + "=" * 70)
    out.append("ВОПРОСЫ К ЭКЗАМЕНУ")
    out.append("=" * 70)
    for para in doc3.paragraphs:
        t = para.text.strip()
        if t:
            out.append(t)
except Exception as e:
    out.append(f"[Вопросы ошибка: {e}]")

result = "\n".join(out)
with open(r"C:\MainMalbara\Бгуир\Экзы\ОАиП\extracted_content.txt", "w", encoding="utf-8") as f:
    f.write(result)

print("DONE")
print(f"Extracted {len(out)} lines")
print(f"Output: extracted_content.txt")

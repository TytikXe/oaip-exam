#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from docx import Document

doc = Document(r"C:\MainMalbara\Бгуир\Экзы\ОАиП\ЭКЗАМЕН ОАИП ОТВЕТЫ.docx")

print("=" * 80)
print("СОДЕРЖАНИЕ ДОКУМЕНТА")
print("=" * 80)

for i, para in enumerate(doc.paragraphs):
    if para.text.strip():
        # Показываем первые 150 символов каждого параграфа
        text = para.text[:150].strip()
        if text:
            print(f"\n[{i}] {text}...")

print("\n" + "=" * 80)
print(f"ВСЕГО ПАРАГРАФОВ: {len(doc.paragraphs)}")
print("=" * 80)

# Ищем вопросы и ответы
print("\n\n📋 ВОПРОСЫ И ОТВЕТЫ:")
print("=" * 80)

in_answer = False
current_question = None

for para in doc.paragraphs:
    text = para.text.strip()
    if not text:
        continue
    
    # Ищем номера вопросов (1., 2., 3. и т.д.)
    if text[0].isdigit() and len(text) > 2 and text[1] == '.':
        current_question = text
        in_answer = False
        print(f"\n❓ {text[:100]}")
    
    # Ищем ответы (строки, начинающиеся с букв после вопроса)
    elif current_question and len(text) > 5:
        print(f"   → {text[:120]}")

print("\n" + "=" * 80)

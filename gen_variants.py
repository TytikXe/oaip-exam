#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open(r'C:\MainMalbara\Бгуир\Экзы\ОАиП\data.js', 'r', encoding='utf-8') as f:
    all_lines = f.readlines()

head_lines = all_lines[:1235]

rest = ""

for variant_num in range(2, 11):
    rest += f"""    {{
        num: {variant_num},
        questions: [
            {{
                question: "Вариант {variant_num}, задание 1: Напишите программу для чтения двух чисел и вывода их суммы.",
                answer: `#include <stdio.h>
int main() {{
    int a, b;
    scanf("%d %d", &a, &b);
    printf("Сумма: %d\\n", a + b);
    return 0;
}}`,
                explanation: "scanf читает две целые переменные, затем выводится их сумма через printf."
            }},
            {{
                question: "Вариант {variant_num}, задание 2: Объясните разницу между char и int.",
                answer: `char хранит один символ (1 байт, ASCII код от -128 до 127).
int хранит целое число (обычно 4 байта, от -2^31 до 2^31-1).

#include <stdio.h>
int main() {{
    char c = 'A';    // 65 в ASCII
    int n = 65;
    printf("%c = %d\\n", c, c);     // A = 65
    printf("sizeof(char) = %d\\n", sizeof(char));  // 1
    printf("sizeof(int) = %d\\n", sizeof(int));    // 4
    return 0;
}}`,
                explanation: "char для символов, int для чисел. Разный размер и диапазон значений."
            }},
            {{
                question: "Вариант {variant_num}, задание 3: Напишите цикл, который выводит числа от 1 до 10.",
                answer: `#include <stdio.h>
int main() {{
    for (int i = 1; i <= 10; i++) {{
        printf("%d ", i);
    }}
    printf("\\n");
    return 0;
}}`,
                explanation: "Цикл for с инициализацией i=1, условием i<=10 и инкрементом i++."
            }},
            {{
                question: "Вариант {variant_num}, задание 4: Создайте функцию для проверки чётного числа.",
                answer: `#include <stdio.h>

int is_even(int n) {{
    return n % 2 == 0;
}}

int main() {{
    printf("4 чётное? %d\\n", is_even(4));      // 1 (true)
    printf("7 чётное? %d\\n", is_even(7));      // 0 (false)
    return 0;
}}`,
                explanation: "Функция возвращает 1 если число делится на 2 без остатка (n % 2 == 0), иначе 0."
            }},
            {{
                question: "Вариант {variant_num}, задание 5: Напишите код для поиска максимума в массиве.",
                answer: `#include <stdio.h>

int main() {{
    int arr[] = {{3, 7, 2, 9, 1, 5}};
    int max = arr[0];
    for (int i = 1; i < 6; i++) {{
        if (arr[i] > max) {{
            max = arr[i];
        }}
    }}
    printf("Максимум: %d\\n", max);
    return 0;
}}`,
                explanation: "Инициализируем max первым элементом, затем сравниваем все остальные. Больший элемент становится новым max."
            }},
            {{
                question: "Вариант {variant_num}, задание 6: Как работает оператор if-else?",
                answer: `if (условие) {{
    // Выполняется если условие истинно
}} else {{
    // Выполняется если условие ложно
}}

#include <stdio.h>
int main() {{
    int age = 18;
    if (age >= 18) {{
        printf("Взрослый\\n");
    }} else {{
        printf("Несовершеннолетний\\n");
    }}
    return 0;
}}`,
                explanation: "Условие проверяется - если true, выполнится первый блок, иначе второй (если есть else)."
            }},
            {{
                question: "Вариант {variant_num}, задание 7: Что такое указатель и как его объявить?",
                answer: `Указатель хранит адрес другой переменной.

#include <stdio.h>
int main() {{
    int x = 10;
    int *p = &x;
    printf("x = %d\\n", x);
    printf("p = %p\\n", p);
    printf("*p = %d\\n", *p);
    *p = 20;
    printf("x = %d\\n", x);
    return 0;
}}`,
                explanation: "Оператор & берёт адрес, * разадресирует указатель (доступ по адресу)."
            }},
            {{
                question: "Вариант {variant_num}, задание 8: Как открыть и читать файл?",
                answer: `#include <stdio.h>

int main() {{
    FILE *fp = fopen("data.txt", "r");
    if (fp == NULL) {{
        printf("Ошибка открытия файла!\\n");
        return 1;
    }}
    
    char buffer[256];
    while (fgets(buffer, sizeof(buffer), fp) != NULL) {{
        printf("%s", buffer);
    }}
    
    fclose(fp);
    return 0;
}}`,
                explanation: "fopen открывает файл (r=чтение), fgets читает строку, fclose закрывает. Всегда проверяем NULL."
            }},
            {{
                question: "Вариант {variant_num}, задание 9: Объясните структуру struct.",
                answer: `struct Point {{
    int x;
    int y;
}};

#include <stdio.h>
int main() {{
    struct Point p1;
    p1.x = 10;
    p1.y = 20;
    printf("Точка: (%d, %d)\\n", p1.x, p1.y);
    
    struct Point p2 = {{5, 15}};
    printf("Точка: (%d, %d)\\n", p2.x, p2.y);
    
    return 0;
}}`,
                explanation: "Структура объединяет разные типы данных в один объект. Доступ к полям через оператор точка (.)."
            }},
            {{
                question: "Вариант {variant_num}, задание 10: Как работает malloc и free?",
                answer: `#include <stdlib.h>
#include <stdio.h>

int main() {{
    int *arr = (int*) malloc(5 * sizeof(int));
    if (arr == NULL) {{
        printf("Ошибка памяти!\\n");
        return 1;
    }}
    
    for (int i = 0; i < 5; i++) {{
        arr[i] = i * 10;
    }}
    
    for (int i = 0; i < 5; i++) {{
        printf("%d ", arr[i]);
    }}
    printf("\\n");
    
    free(arr);
    return 0;
}}`,
                explanation: "malloc выделяет память на heap, free освобождает. sizeof(int)*5 для массива из 5 int. Всегда проверяем NULL."
            }}
        ]
    }}"""
    if variant_num < 10:
        rest += ","
    rest += "\n"

final = "".join(head_lines) + rest + "];\n"

with open(r'C:\MainMalbara\Бгуир\Экзы\ОАиП\data.js', 'w', encoding='utf-8') as f:
    f.write(final)

print("OK")

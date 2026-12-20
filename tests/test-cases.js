/* テストケース（資料/test-cases.json と同じ内容）。ブラウザでも読めるようJS形式にしています。 */
var WATASHIIRO_TEST_CASES = {
  "sourceExamples": [
    {
      "surname": "HORIGUCHI",
      "given": "MIHO",
      "expected": {
        "A": 5,
        "B": 9
      }
    },
    {
      "birth": "1975-10-06",
      "expected": {
        "C": 11
      }
    }
  ],
  "additionalTests": [
    {
      "birth": "2000-02-29",
      "expected": {
        "C": 6
      }
    },
    {
      "birth": "2001-02-29",
      "expectedError": true
    },
    {
      "surname": "K",
      "given": "R",
      "expected": {
        "A": 4,
        "B": 4
      }
    }
  ],
  "reduction": [
    {
      "input": 33,
      "expected": 6
    },
    {
      "input": 22,
      "expected": 22
    },
    {
      "input": 29,
      "expected": 11
    }
  ],
  "biorhythm": [
    {
      "label": "p17 例：2013年の運勢 11月9日生まれ",
      "type": "year",
      "year": 2013,
      "birthMonth": 11,
      "birthDay": 9,
      "expected": 8
    },
    {
      "label": "p17 例：2013年2月の運勢 1976/11/9生まれ（C=7）",
      "type": "month",
      "year": 2013,
      "month": 2,
      "bcn": 7,
      "expected": 6
    },
    {
      "label": "p17 例：2013年3月15日の運勢 C=7",
      "type": "day",
      "year": 2013,
      "month": 3,
      "day": 15,
      "bcn": 7,
      "expected": 22
    },
    {
      "label": "手書き演習：社会バイオリズム 2021年",
      "type": "social",
      "year": 2021,
      "expected": 5
    },
    {
      "label": "手書き演習：2020年の運勢 7月1日生まれ",
      "type": "year",
      "year": 2020,
      "birthMonth": 7,
      "birthDay": 1,
      "expected": 3
    },
    {
      "label": "手書き演習：2021年3月4日 C=4",
      "type": "day",
      "year": 2021,
      "month": 3,
      "day": 4,
      "bcn": 4,
      "expected": 7
    },
    {
      "label": "p17 例のCの出し方：1976/11/9 → 7",
      "type": "bcn",
      "birth": "1976-11-09",
      "expected": 7
    },
    {
      "label": "p18 2が11になる年がある（2025年 1月1日生まれ）",
      "type": "year",
      "year": 2025,
      "birthMonth": 1,
      "birthDay": 1,
      "expected": 11
    },
    {
      "label": "存在しない日はエラー（2021年2月30日）",
      "type": "day",
      "year": 2021,
      "month": 2,
      "day": 30,
      "bcn": 4,
      "expectedError": true
    }
  ]
};
if (typeof module !== "undefined" && module.exports) { module.exports = WATASHIIRO_TEST_CASES; }

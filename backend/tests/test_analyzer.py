from pathlib import Path

import pandas as pd
import pytest

from analyzer import analyze_student


FIXTURES = Path(__file__).parent / "fixtures"


def test_golden_csv_returns_only_weak_topics():
    records = pd.read_csv(FIXTURES / "weak_topics.csv")

    assert analyze_student(records) == ["Algebra"]


def test_missing_required_columns_are_reported():
    records = pd.DataFrame({"Topic": ["Algebra"], "Correct": [0]})

    with pytest.raises(ValueError, match="CSV is missing required columns: Time_Taken"):
        analyze_student(records)


def test_csv_with_no_valid_rows_is_rejected():
    records = pd.DataFrame(
        {"Topic": ["Algebra", "Geometry"], "Correct": [2, 1], "Time_Taken": [90, -1]}
    )

    with pytest.raises(ValueError, match="CSV contains no valid rows"):
        analyze_student(records)

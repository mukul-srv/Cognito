import pandas as pd

REQUIRED_COLUMNS = ('Topic', 'Correct', 'Time_Taken')
WEAK_ACCURACY_THRESHOLD = 0.6
SLOW_RESPONSE_SECONDS = 80


def analyze_student(df):
    missing_columns = [column for column in REQUIRED_COLUMNS if column not in df.columns]
    if missing_columns:
        raise ValueError(f"CSV is missing required columns: {', '.join(missing_columns)}")

    data = df.loc[:, list(REQUIRED_COLUMNS)].copy()
    data['Topic'] = data['Topic'].astype('string').str.strip()
    data['Correct'] = pd.to_numeric(data['Correct'], errors='coerce')
    data['Time_Taken'] = pd.to_numeric(data['Time_Taken'], errors='coerce')
    valid = (
        data['Topic'].notna() & data['Topic'].ne('') &
        data['Correct'].isin((0, 1)) &
        data['Time_Taken'].notna() & data['Time_Taken'].ge(0)
    )
    data = data.loc[valid]
    if data.empty:
        raise ValueError('CSV contains no valid rows. Correct must be 0 or 1 and Time_Taken must be non-negative.')

    topic_stats = data.groupby('Topic').agg(
        total=('Correct', 'size'),
        correct=('Correct', 'sum'),
        average_time=('Time_Taken', 'mean'),
    )
    weak_topics = topic_stats.loc[
        (topic_stats['correct'] / topic_stats['total'] < WEAK_ACCURACY_THRESHOLD) &
        (topic_stats['average_time'] > SLOW_RESPONSE_SECONDS)
    ]
    return weak_topics.index.tolist()

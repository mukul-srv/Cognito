import sys
import json
import pandas as pd
import logging
from analyzer import analyze_student

logging.basicConfig(stream=sys.stderr, level=logging.INFO)


def main():
    if len(sys.argv) != 2:
        print(json.dumps({'error': 'Expected one CSV file path'}))
        sys.exit(1)

    try:
        df = pd.read_csv(sys.argv[1])
        if df.empty:
            raise ValueError('CSV contains no data rows.')
        weak_topics = analyze_student(df)
        print(json.dumps({'weak_topics': weak_topics}, ensure_ascii=False))
    except (OSError, UnicodeError, pd.errors.ParserError, ValueError) as error:
        logging.warning('CSV analysis input rejected: %s', error)
        print(json.dumps({'error': str(error)}, ensure_ascii=False))
        sys.exit(1)
    except Exception:
        logging.exception('Unexpected CSV analysis failure')
        print(json.dumps({'error': 'Unexpected analysis failure.'}))
        sys.exit(1)


if __name__ == '__main__':
    main()

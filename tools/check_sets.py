"""Read-only local review of a private manicure folder. Performs no upload or training."""
from collections import defaultdict
from pathlib import Path
import argparse
import csv
import hashlib
import itertools
import sys

ANGLES = ('top', 'three_quarter', 'side')
LIGHTS = ('soft_daylight', 'direct_sun', 'open_shade', 'warm_indoor')
FIELDS = ('filename', 'set_id', 'subject_id', 'angle', 'lighting', 'shadow',
          'shape', 'length', 'finish', 'color', 'design', 'hand', 'polish_id',
          'filter', 'usage', 'permission_ref', 'notes')
MODES = ('reference_only', 'training_approved', 'excluded')


def digest(path):
    checksum = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(262144), b''):
            checksum.update(chunk)
    return checksum.digest()


def inspect(folder):
    images = folder / 'images'
    if not images.is_dir() or images.is_symlink():
        raise ValueError('Please include an images folder.')
    issues = []
    seen = set()
    hashes = {}
    subjects = {}
    views = defaultdict(set)
    candidates = 0
    with (folder / 'labels.csv').open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        if not reader.fieldnames or set(reader.fieldnames) != set(FIELDS) or len(reader.fieldnames) != len(FIELDS):
            raise ValueError('Use the column names from the labels.csv template.')
        for n, row in enumerate(reader, 2):
            if None in row:
                issues.append(f'Row {n} has extra columns. Quote notes containing commas.')
                continue
            row = {k: (v or '').strip() for k, v in row.items()}
            name, usage = row['filename'], row['usage']
            if not name or Path(name).name != name or name in ('.', '..') or '\\' in name:
                issues.append(f'Row {n} needs one local filename.')
                continue
            if name in seen:
                issues.append(f'Row {n} repeats a filename.')
                continue
            seen.add(name)
            if usage == 'excluded':
                continue
            if usage not in MODES:
                issues.append(f'Row {n} needs a valid usage value.')
                continue
            missing = [k for k in FIELDS if not row[k] and k not in ('permission_ref', 'notes')]
            if missing:
                issues.append(f'Row {n} missing ' + ', '.join(missing))
                continue
            file = images / name
            if file.is_symlink() or not file.is_file() or file.stat().st_size == 0:
                issues.append(f'Row {n} needs a nonempty original file in images.')
                continue
            code = digest(file)
            if code in hashes:
                issues.append(f'Row {n} duplicates the file on row {hashes[code]}.')
                continue
            hashes[code] = n
            group = row['set_id']
            if subjects.setdefault(group, row['subject_id']) != row['subject_id']:
                issues.append(f'Row {n} changes wearer within one set.')
                continue
            views[group].add((row['angle'], row['lighting']))
            if usage == 'training_approved':
                if row['permission_ref'].lower() in ('', 'unknown', 'none', 'no', 'n/a', 'pending'):
                    issues.append(f'Row {n} needs a permission record or reference_only status.')
                else:
                    candidates += 1
    unlabeled = sum(1 for p in images.iterdir() if p.is_file() and not p.name.startswith('.') and p.name not in seen)
    if unlabeled:
        issues.append(f'{unlabeled} files have no label row.')
    print(f'{len(hashes)} unique files in review. {len(views)} manicure sets.')
    for group, captured in views.items():
        absent = [a + '/' + l for a, l in itertools.product(ANGLES, LIGHTS) if (a, l) not in captured]
        print(f'{group!r} covers {12-len(absent)}/12 suggested views.')
        if absent:
            print('  Optional views to add — ' + ', '.join(absent))
    for message in issues:
        print(message)
    if issues:
        print('Resolve label issues before selecting any training data.')
    else:
        print(f'{candidates} rows marked for training still need human permission review.')
    return 1 if issues else 0


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, help='Private directory containing images/ and labels.csv')
    try:
        sys.exit(inspect(parser.parse_args().folder))
    except (OSError, ValueError, csv.Error) as error:
        sys.exit(str(error))

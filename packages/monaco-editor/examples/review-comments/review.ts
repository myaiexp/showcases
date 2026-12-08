// The two versions of the file under review, and the comments left on it

export const ORIGINAL = `import json


def load(path):
    f = open(path)
    data = json.load(f)
    return data


def save(path, data):
    f = open(path, "w")
    json.dump(data, f)
`;

export const MODIFIED = `import json
from pathlib import Path


def load(path: Path) -> dict:
    with path.open() as f:
        return json.load(f)


def save(path: Path, data: dict) -> None:
    with path.open("w") as f:
        json.dump(data, f, indent=2)
`;

/** A comment on a line of the modified file. */
export interface Comment {
  line: number;
  author: string;
  text: string;
}

export const COMMENTS: Comment[] = [
  { line: 5, author: 'Ada', text: 'Nice: the context manager closes the file.' },
  { line: 10, author: 'Lin', text: 'Should save() create the parent folder?' },
  { line: 12, author: 'Ada', text: 'indent=2 makes the diffs readable too.' },
];

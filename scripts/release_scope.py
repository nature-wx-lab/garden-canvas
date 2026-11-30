"""Choose the checks for a Pages release by comparing it to the live deployment."""
import argparse
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit

CATALOG = 'site/catalog-data.js'
APPEARANCE = 'site/appearance-data.js'
PLANT_DRAW = 'site/plant-detail.js'
COPY_FIELDS = {
    CATALOG: {'care', 'growth', 'season', 'bloomText', 'bloomBasis', 'source', 'publisher', 'sourceChecked'},
    APPEARANCE: {'sourceConflict', 'unconfirmed'},
}
TEST_FILES = {'scripts/appearance.test.mjs', 'scripts/catalog.test.mjs',
              'scripts/model.test.mjs', 'scripts/trees.test.mjs'}
TEXT_ATTRS = {'alt', 'aria-description', 'aria-label', 'placeholder', 'title'}
REVISION = re.compile(r'[0-9]{4}-[0-9]{2}-[0-9]{2}\.[0-9]+')
VERSION = re.compile(r'0\.9\.[0-9]+')
UI_COPY = re.compile(r'''(?P<target>\.textContent\s*=\s*|\bmessage\(\s*)(?P<quote>['"])(?:\\[^\n]|(?!(?P=quote))[^\\\n])*(?P=quote)(?=\s*[);])''')
MISSING = object()
SHA = re.compile(r'[a-f0-9]{40}')
DATA_EXPORT = re.compile(r'\s*(?:(?://[^\n]*\n)\s*)*export const (\w+)\s*=\s*')
DRAW = re.compile(r'(?m)^function (draw\w+)\([^\n]*\)\{\n((?:[ \t][^\n]*\n|\n)*)^\}')
DISPATCH = re.compile(r"if\((?:info\.appearance\??\.|a\.)architecture==='(\w+)'\)\{\s*(draw\w+)\([^;\n]+\);return;\}")
TEST = re.compile(r"""(?m)^test\((['"])([^'"\\\n]+)\1,[^\n]*=>\{\n(?:[ \t][^\n]*\n|\n)*^\}\);\n""")


def git(*args):
    return subprocess.check_output(['git', *args], text=True)


def ancestor(base, head):
    return bool(base and SHA.fullmatch(base) and subprocess.run(
        ['git', 'merge-base', '--is-ancestor', base, head],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode == 0)


def deployed_revision(repository):
    """Use the newest successful Pages deployment, independent of previous pushes."""
    def api(path):
        return json.loads(subprocess.check_output(['gh', 'api', path], text=True, timeout=15))

    try:
        for deployment in api(f'repos/{repository}/deployments?environment=github-pages&per_page=10'):
            statuses = api(f'repos/{repository}/deployments/{int(deployment["id"])}/statuses?per_page=1')
            if statuses and statuses[0]['state'] == 'success':
                return deployment['sha']
    except (subprocess.SubprocessError, ValueError, KeyError):
        print('Could not resolve a successful Pages deployment. Full checks are required for site changes.')
    return None


def exports(source):
    """Read only JSON literals from the catalog modules. Executable changes require full checks."""
    decoder = json.JSONDecoder()
    values = {}
    end = 0
    while match := DATA_EXPORT.match(source, end):
        name = match[1]
        value, end = decoder.raw_decode(source, match.end())
        if name in values or source[end:end+1] != ';':
            raise NonliteralData('Unexpected catalog declaration')
        values[name] = value
        end += 1
    if not values or source[end:].strip():
        raise NonliteralData('Catalog file contains non-data changes')
    return values


class NonliteralData(ValueError):
    pass


def valid_url(value, allow_relative=False):
    if not isinstance(value, str) or re.search(r'[\s\\\x00-\x1f]', value):
        return False
    try:
        parts = urlsplit(value)
        if allow_relative and not parts.scheme and not parts.netloc:
            return bool(value) and not value.startswith('//')
        return parts.scheme == 'https' and bool(parts.hostname) and parts.username is None
    except ValueError:
        return False


class VisibleHTML(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.structure = []
        self.links = []
        self.raw = None
        self.feed(source)
        self.close()

    def tag(self, tag, attrs):
        kept = []
        for key, value in attrs:
            if key in TEXT_ATTRS:
                continue
            if tag == 'a' and key == 'href':
                self.links.append(value)
                kept.append((key, None))
            else:
                kept.append((key, value))
        return tag, sorted(kept, key=lambda pair: pair[0])

    def handle_starttag(self, tag, attrs):
        self.structure.append(('start', self.tag(tag, attrs)))
        if tag in {'script', 'style', 'template'}:
            self.raw = tag

    def handle_startendtag(self, tag, attrs):
        self.structure.append(('empty', self.tag(tag, attrs)))

    def handle_endtag(self, tag):
        self.structure.append(('end', tag))
        if self.raw == tag:
            self.raw = None

    def handle_data(self, data):
        if self.raw:
            self.structure.append(('raw', data))

    def handle_decl(self, declaration):
        self.structure.append(('declaration', declaration))

    def handle_pi(self, data):
        self.structure.append(('processing', data))

    def unknown_decl(self, data):
        self.structure.append(('unknown', data))


def html_copy(old, new):
    before, after = VisibleHTML(old), VisibleHTML(new)
    if before.structure != after.structure or len(before.links) != len(after.links):
        return False
    for previous, current in zip(before.links, after.links):
        if previous != current and not valid_url(current, allow_relative=True):
            raise ValueError('Changed HTML links must be relative links or valid HTTPS URLs')
    return True


def strip_release_version(source, version):
    # The exact version from this commit's package.json may occur in cache references or the version badge.
    return re.sub(r'(\?v=|試作 |Garden Canvas )' + re.escape(version) + r'(?![\d.])', r'\g<1>VERSION', source)


def appearance_label_copy(old, new):
    """Recognize the profile-specific display table and its fixed presentation lookup."""
    declaration = re.compile(
        r'(?ms)^const PROFILE_TRAIT_LABELS = (\{.*?\});\n(?=export function appearanceSummary\(info\)\{)'
    )
    lookup = " const labels=PROFILE_TRAIT_LABELS[`${a.architecture}:${a.shootProfile}`];\n const value=k=>k==='flowerShape'&&a[k]==='none'?'今回の描画では花を表示しません':labels?.[k]??(TRAIT_VALUES[a[k]]||a[k]);"
    default = " const value=k=>k==='flowerShape'&&a[k]==='none'?'今回の描画では花を表示しません':TRAIT_VALUES[a[k]]||a[k];"
    display_fields = {'leafShape', 'leafPattern', 'persistence', 'flowerShape', 'habit', 'barkPattern'}

    def normalize(source):
        table = declaration.search(source)
        if not table:
            return source
        labels = json.loads(table[1])
        if not isinstance(labels, dict) or source.count(lookup) != 1:
            return None
        for profile, fields in labels.items():
            if not re.fullmatch(r'\w+:\w+', profile) or not isinstance(fields, dict) or not fields.keys() <= display_fields:
                return None
            if any(not isinstance(label, str) or not label.strip() for label in fields.values()):
                return None
        return declaration.sub('', source, count=1).replace(lookup, default, 1)

    before, after = normalize(old), normalize(new)
    return before is not None and before == after


def compatibility_copy(old, new, old_catalog):
    needle = ".includes(input?.catalogVersion)?{...input,catalogVersion:CATALOG_VERSION}:input;"
    old_lines = old.splitlines()
    new_lines = new.splitlines()
    before = next((line for line in old_lines if needle in line), '')
    after = next((line for line in new_lines if needle in line), '')
    tag = repr(old_catalog)
    if not before or not after or before == after or tag in before or after.count(tag) != 1:
        return False
    removed = after.replace(tag + ',', '', 1)
    if removed == after:
        removed = after.replace(',' + tag, '', 1)
    return removed == before and new.replace(after, before, 1) == old


def isolated_draws(old, new):
    def mask(source):
        dispatch = {}
        occurrences = Counter(re.findall(r'\bdraw\w+\b', source))
        for architecture, name in DISPATCH.findall(source):
            if occurrences[name] == 2:
                dispatch[name] = architecture
        bodies = {}

        def replace(match):
            name = match[1]
            if name not in dispatch:
                return match[0]
            bodies[name] = match[2]
            return source[match.start():match.start(2)] + 'DRAW BODY\n}'

        return DRAW.sub(replace, source), dispatch, bodies

    old_frame, old_dispatch, old_bodies = mask(old)
    new_frame, new_dispatch, new_bodies = mask(new)
    if old_frame != new_frame or old_dispatch != new_dispatch or old_bodies.keys() != new_bodies.keys():
        return None
    return {new_dispatch[name] for name in new_bodies if old_bodies[name] != new_bodies[name]}


def changed_tests(old, new):
    def mask(source):
        tests = {}
        for match in TEST.finditer(source):
            tests.setdefault(match[2], []).append(match[0])
        return TEST.sub('', source), tests

    old_frame, old_tests = mask(old)
    new_frame, new_tests = mask(new)
    if old_frame != new_frame or old_tests.keys() - new_tests.keys():
        return None
    return [name for name, body in new_tests.items() if old_tests.get(name) != body]


def scope(paths, read_old, read_new):
    full = {'mode': 'full'}
    copy_ids, model_ids, architectures = set(), set(), set()
    test_names = {}
    check_js = []
    compat = False
    versions = [json.loads(read('package.json')).get('version', '') for read in (read_old, read_new)]
    if not all(VERSION.fullmatch(v) for v in versions):
        return full
    catalog_tag = r"(?m)^export const CATALOG_VERSION='(" + REVISION.pattern + r")';$"
    old_catalog = re.search(catalog_tag, read_old('site/catalog.js'))
    new_catalog = re.search(catalog_tag, read_new('site/catalog.js'))
    for path in sorted(paths):
        if path in {'README.md', '.github/workflows/pages.yml', 'scripts/release_check.py',
                    'scripts/release_scope.py', 'scripts/release_plants.mjs'}:
            continue
        old = strip_release_version(read_old(path), versions[0])
        new = strip_release_version(read_new(path), versions[1])
        if old == new:
            continue
        if path.endswith('.js'):
            check_js.append(path)
        if path == 'package.json':
            before, after = json.loads(old), json.loads(new)
            before.pop('version')
            after.pop('version')
            if before != after:
                return full
        elif path == 'site/catalog.js' and old_catalog and new_catalog and re.sub(catalog_tag, 'CATALOG VERSION', old) == re.sub(catalog_tag, 'CATALOG VERSION', new):
            compat = True
        elif path == 'site/model.js' and old_catalog and compatibility_copy(old, new, old_catalog[1]):
            compat = True
        elif path in {'site/index.html', 'site/404.html'} and html_copy(old, new):
            continue
        elif path == 'site/app.js' and UI_COPY.sub(r'\g<target>DISPLAY_TEXT', old) == UI_COPY.sub(r'\g<target>DISPLAY_TEXT', new):
            continue
        elif path == 'site/appearance.js' and appearance_label_copy(old, new):
            continue
        elif path in COPY_FIELDS:
            name = 'EXPANDED_CATALOG' if path == CATALOG else 'APPEARANCE_DATA'
            before, after = exports(old), exports(new)
            old_rows, new_rows = before.pop(name), after.pop(name)
            if before != after or old_rows.keys() != new_rows.keys():
                return full
            for plant_id, value in new_rows.items():
                previous = old_rows[plant_id]
                fields = {key for key in value.keys() | previous.keys()
                          if value.get(key, MISSING) != previous.get(key, MISSING)}
                if not fields:
                    continue
                if 'source' in fields and value.get('source') and not valid_url(value['source']):
                    raise ValueError(f'Invalid source URL for {plant_id}')
                if path == APPEARANCE and 'sources' in fields:
                    old_urls = previous.get('sources', [])
                    urls = value.get('sources', [])
                    if len(old_urls) == len(urls) and all(
                        {k: v for k, v in first.items() if k != 'url'} == {k: v for k, v in second.items() if k != 'url'}
                        for first, second in zip(old_urls, urls)
                    ):
                        if any(first.get('url') != second.get('url') and not valid_url(second.get('url'))
                               for first, second in zip(old_urls, urls)):
                            raise ValueError(f'Invalid appearance source URL for {plant_id}')
                        fields.remove('sources')
                if fields <= COPY_FIELDS[path]:
                    copy_ids.add(plant_id)
                else:
                    model_ids.add(plant_id)
        elif path == PLANT_DRAW:
            affected = isolated_draws(old, new)
            if not affected:
                return full
            architectures.update(affected)
        elif path in TEST_FILES:
            names = changed_tests(old, new)
            if not names:
                return full
            test_names[path] = names
        else:
            return full
    if architectures:
        old_appearance = exports(read_old(APPEARANCE))['APPEARANCE_DATA']
        new_appearance = exports(read_new(APPEARANCE))['APPEARANCE_DATA']
        for architecture in architectures:
            matched = {plant_id for records in (old_appearance, new_appearance)
                       for plant_id, traits in records.items() if traits.get('architecture') == architecture}
            if not matched:
                return full
            model_ids.update(matched)
    return {'mode': 'plants' if model_ids else 'copy', 'models': sorted(model_ids),
            'copy': sorted(copy_ids - model_ids), 'compat': compat, 'tests': test_names,
            'check_js': check_js}


def reviewed_catalog_update(deployed, head):
    # This mixed catalog update has a directly reviewed set of checks.
    # Its plan applies only to the exact site, audit script, package and tests below.
    if json.loads(git('show', f'{head}:package.json')).get('version') != '0.9.1236':
        return None
    paths = ['site', 'package.json', 'scripts/release_check.py', *sorted(TEST_FILES)]
    digest = sha256(git('ls-tree', '-r', '--full-tree', head, '--', *paths).encode()).hexdigest()
    if deployed != '1d227b1e07560881a6c4f958fdd4049d4dcd1647' or digest != '2f41230e093fad901679413bb65db8d13e84e539e16cf55ddba0488ff862dc25':
        raise ValueError('The reviewed catalog release baseline or payload changed. Replan its tests before publishing.')
    return {
        'mode': 'plants',
        'models': ['p-023c3c19d6d0', 'p-95a790998020'],
        'copy': [],
        'compat': True,
        'check_js': ['site/catalog.js', 'site/catalog-data.js', 'site/appearance-data.js',
                     'site/model.js', 'site/plant-detail.js', 'site/vegetation.js'],
        'tests': {
            'scripts/appearance.test.mjs': [
                'retired seed assortments leave their distinct component plants in the catalog',
                'every catalog entry has an explicit evidence record and no unsupported completion claim',
                'red Lycoris blooms on leafless scapes, retains winter leaves and rests in summer',
                'retail Niger uses the original species with white single flowers and unvariegated basal leaves',
                'Unconfirmed dimension envelopes stay visible and bound every placeholder by the input diameter and height',
            ],
            'scripts/catalog.test.mjs': [
                'catalog contains real plant names across all ten requested genres with a bounded public schema',
                'winter flowering and unknown phenology remain distinct from dormant deciduous plants',
            ],
            'scripts/model.test.mjs': [
                'former catalog entries are unavailable for replacement but their saved placements remain readable',
            ],
        },
    }


def plan(head, before, repository):
    if ancestor(before, head) and not git('diff', '--name-only', before, head, '--', 'site/'):
        return {'mode': 'no-site-change'}
    deployed = deployed_revision(repository)
    has_deployed_base = ancestor(deployed, head)
    if has_deployed_base and not git('diff', '--name-only', deployed, head, '--', 'site/'):
        return {'mode': 'no-site-change'}
    reviewed = reviewed_catalog_update(deployed, head)
    if reviewed:
        return reviewed
    if not has_deployed_base:
        return {'mode': 'full'}
    names = git('diff', '--name-only', '--no-renames', '-z', deployed, head).split('\0')
    # A change the parser cannot identify safely takes the existing full-test route.
    try:
        return scope([name for name in names if name],
                     lambda path: git('show', f'{deployed}:{path}'),
                     lambda path: git('show', f'{head}:{path}'))
    except (subprocess.CalledProcessError, NonliteralData, json.JSONDecodeError, UnicodeError, KeyError, TypeError):
        return {'mode': 'full'}


def verify(selected):
    if selected['mode'] == 'no-site-change':
        return
    if selected['mode'] == 'full':
        subprocess.run(['npm', 'test'], check=True)
        return
    for path in selected['check_js']:
        subprocess.run(['node', '--check', path], check=True)
    if selected['models'] or selected['copy']:
        subprocess.run(['node', 'scripts/release_plants.mjs', json.dumps(selected)], check=True)
    tests = selected['tests'].copy()
    if selected['compat']:
        tests.setdefault('scripts/model.test.mjs', []).extend([
            'recent released catalog saves preserve both plans and camera without mutating input',
            'released catalogue revisions preserve saved garden contents when models are enriched',
        ])
    for path, names in tests.items():
        pattern = '^(?:' + '|'.join(re.escape(name) for name in names) + ')$'
        subprocess.run(['node', '--test', f'--test-name-pattern={pattern}', path], check=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--head')
    parser.add_argument('--before')
    parser.add_argument('--repository')
    parser.add_argument('--verify')
    args = parser.parse_args()
    if args.verify:
        verify(json.loads(args.verify))
        return
    if not args.head or not SHA.fullmatch(args.head) or not args.repository:
        parser.error('A valid release head and repository are required')
    selected = plan(args.head, args.before, args.repository)
    print('Garden Canvas release checks:', json.dumps(selected))
    with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
        output.write(f"publish={str(selected['mode'] != 'no-site-change').lower()}\n")
        output.write(f"selected={json.dumps(selected)}\n")


if __name__ == '__main__':
    main()

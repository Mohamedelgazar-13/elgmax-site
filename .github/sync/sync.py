#!/usr/bin/env python3
"""بيبني صفحة كل برنامج من آخر نسخة على main في المستودع بتاعه، ويحطها في مكانها على elgmax.com لو اتغيرت.
بيشتغل من .github/workflows/sync-programs.yml. محتاج السر PROGRAMS_READ_TOKEN (قراءة بس لمستودعات البرامج)."""
import json, os, shlex, shutil, subprocess, sys, tempfile
site = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
owner = os.environ.get('OWNER', 'Mohamedelgazar-13')
token = os.environ.get('TOKEN', '')
progs = json.load(open(os.path.join(os.path.dirname(__file__), 'programs.json'), encoding='utf-8'))
changed, failed, report = [], [], []
work = tempfile.mkdtemp()
for p in progs:
    d = os.path.join(work, p['repo'])
    url = 'https://x-access-token:%s@github.com/%s/%s.git' % (token, owner, p['repo'])
    try:
        subprocess.run(['git', 'clone', '-q', '--depth', '1', url, d], check=True, capture_output=True, text=True)
        sha = subprocess.run(['git', '-C', d, 'rev-parse', '--short', 'HEAD'], check=True, capture_output=True, text=True).stdout.strip()
        r = subprocess.run(shlex.split(p['build']), cwd=d, capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError('build failed: ' + (r.stderr or r.stdout)[-600:])
        page = open(os.path.join(d, p['out']), encoding='utf-8').read()
        if p.get('robots') and 'name="robots"' not in page[:3000]:
            tag = '<meta charset="utf-8">'
            i = page.index(tag) + len(tag)
            page = page[:i] + '\n<meta name="robots" content="noindex">' + page[i:]
        for t in p['to']:
            f = os.path.join(site, t)
            old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
            if old != page:
                os.makedirs(os.path.dirname(f), exist_ok=True)
                open(f, 'w', encoding='utf-8').write(page)
                changed.append('%s (%s@%s)' % (t, p['repo'], sha))
        report.append('%s@%s ok' % (p['repo'], sha))
    except Exception as e:
        msg = str(e).replace(token, '***') if token else str(e)
        failed.append(p['repo']); report.append('%s FAILED: %s' % (p['repo'], msg[-300:]))
shutil.rmtree(work, ignore_errors=True)
print('\n'.join(report))
open(os.environ.get('GITHUB_OUTPUT', os.devnull), 'a').write('changed=%s\nmsg=%s\n' % (
    'yes' if changed else 'no', 'تحديث تلقائي لصفحات البرامج: ' + '، '.join(changed)))
if failed:
    print('::warning::ما اتبنتش: ' + ', '.join(failed))

#!/usr/bin/env python3
"""r1e9 runner: compiles and runs your code on this computer, for the Run button of r1e9's LeetCode layout.

    python3 r1e9_runner.py          (Windows: py r1e9_runner.py)
    python3 r1e9_runner.py --pair   let one more browser use it

Needs Python 3.8+ and the compilers of the languages you use, on PATH. Nothing else to install.

It runs programs, so it is strict about who may ask: it listens on 127.0.0.1 only, and answers only a browser extension,
the first one that calls it (remembered in ~/.r1cf-runner.json). Websites cannot pretend to be an extension.
The programs themselves are not sandboxed: they can do what you can do. Run only code you trust.
"""
import atexit, hashlib, json, os, re, shutil, signal, subprocess, sys, tempfile, threading, time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor, TimeoutError as NotYet
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSION, PORT = 1, 8017
WIN = os.name == 'nt'
STORE = Path(os.environ.get('R1CF_STORE') or Path.home() / '.r1cf-runner.json')
MAX_BODY, MAX_OUT, MAX_ERR = 32 << 20, 4 << 20, 64 << 10
COMPILE_LIMIT, RUN_LIMIT, KEEP = 90, 20, 20
EXT = re.compile(r'(chrome|moz)-extension://[a-z0-9-]+')
FILE = re.compile(r'\w[\w-]{0,40}(\.\w{1,8})?')

tmp = Path(tempfile.mkdtemp(prefix='r1cf-'))
live, live_lock, one_run = set(), threading.Lock(), threading.Lock()


class Refused(Exception):
    """Something to tell the person: no compiler, unknown language..."""


# ---------- programs ----------
def kill(p):
    try:
        if WIN:
            if p.poll() is None:
                subprocess.run(['taskkill', '/T', '/F', '/PID', str(p.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            os.killpg(p.pid, signal.SIGKILL)         # it leads its own group, so its children go too
    except (ProcessLookupError, PermissionError):
        pass


def execute(cmd, cwd, limit, stdin=None, max_out=MAX_OUT):
    """Runs a program -> dict(code, out, err, ms, late, full)"""
    flags = {'creationflags': subprocess.CREATE_NO_WINDOW} if WIN else {'start_new_session': True}
    with (open(stdin, 'rb') if stdin else open(os.devnull, 'rb')) as given:
        began = time.perf_counter()
        p = subprocess.Popen(cmd, cwd=str(cwd), stdin=given, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **flags)
    with live_lock:
        live.add(p)
    full = []

    def read(pipe, into, most, stop):
        size = 0
        for part in iter(lambda: pipe.read1(65536), b''):
            if size < most:
                into.append(part[:most - size])
            size += len(part)
            if size > most and stop and not full:
                full.append(1)
                kill(p)
    out, err = [], []
    readers = [threading.Thread(target=read, args=a, daemon=True) for a in ((p.stdout, out, max_out, True), (p.stderr, err, MAX_ERR, False))]
    for t in readers:
        t.start()
    late = False
    try:
        p.wait(limit)
    except subprocess.TimeoutExpired:
        late = True
    ms = round((time.perf_counter() - began) * 1000)
    kill(p)
    p.wait()
    for t in readers:
        t.join(2)
    with live_lock:
        live.discard(p)
    text = lambda parts: b''.join(parts).decode('utf-8', 'replace')
    return {'code': p.returncode, 'out': text(out), 'err': text(err), 'ms': ms, 'late': late, 'full': bool(full)}


def need(what, *names):
    for n in names:
        if shutil.which(n):
            return shutil.which(n)
    raise Refused(f'No {what} on this computer: the runner looked for {" / ".join(names)} on PATH')


stds = {}


def std(cc, lang, wanted):
    """The newest standard up to the wanted one that this compiler knows"""
    key = (cc, lang, wanted)
    if key not in stds:
        old = {'c++': ['23', '2b', '20', '2a', '17', '14', '11'], 'c': ['23', '2x', '17', '11', '99']}[lang]
        for v in old[old.index(wanted):] if wanted in old else old:
            flag = f'-std=gnu{"++" if lang == "c++" else ""}{v}'
            if execute([cc, flag, '-x', lang, '-fsyntax-only', os.devnull], tmp, 20)['code'] == 0:
                stds[key] = [flag]
                break
        else:
            stds[key] = []
    return stds[key]


def plan(lang, name, code, d):
    """-> (file name, compile commands, run command, what is used)"""
    exe = str(d / ('prog.exe' if WIN else 'prog'))
    short = lambda path: Path(path).name.rsplit('.exe', 1)[0]
    if lang in ('cpp', 'c'):
        cpp = lang == 'cpp'
        names = ('g++', 'clang++') if cpp else ('gcc', 'clang')
        cc = need('C++ compiler' if cpp else 'C compiler', *(names[::-1] if 'clang' in name.lower() else names))
        m = re.search(r'\+\+\s?(\d\d)', name) if cpp else re.search(r'C(\d\d)', name)
        flag = std(cc, 'c++' if cpp else 'c', m.group(1) if m else '20' if cpp else '11')
        src = 'main.cpp' if cpp else 'main.c'
        stack = ['-Wl,--stack=268435456'] if WIN else []
        return src, [[cc, *flag, '-O2', '-DONLINE_JUDGE', src, '-o', exe, *stack, *([] if cpp else ['-lm'])]], [exe], ' '.join([short(cc), *(f[5:] for f in flag)])
    if lang == 'python':
        if 'pypy' in name.lower() and shutil.which('pypy3'):
            py = shutil.which('pypy3')
        elif re.search(r'python\s?2', name, re.I):
            py = need('Python 2', 'python2')
        else:
            py = sys.executable
        return 'main.py', [], [py, 'main.py'], 'pypy3' if 'pypy' in short(py) else 'python2' if 'python2' in short(py) else f'Python {sys.version_info[0]}.{sys.version_info[1]}'
    if lang == 'java':
        javac, java = need('Java compiler', 'javac'), need('Java', 'java')
        plain = re.sub(r'//[^\n]*|/\*.*?\*/', ' ', code, flags=re.S)
        pub = re.search(r'\bpublic\s+(?:final\s+|abstract\s+|strictfp\s+)*class\s+(\w+)', plain)
        before = plain.split('static void main')[0]
        main = pub.group(1) if pub else (re.findall(r'\bclass\s+(\w+)', before) or ['Main'])[-1]
        return main + '.java', [[javac, '-encoding', 'UTF-8', main + '.java']], [java, '-Xss64m', '-DONLINE_JUDGE=true', '-cp', str(d), main], 'java'
    if lang == 'kotlin':
        return 'main.kt', [[need('Kotlin compiler', 'kotlinc'), 'main.kt', '-include-runtime', '-d', 'prog.jar']], [need('Java', 'java'), '-Xss64m', '-jar', 'prog.jar'], 'kotlinc'
    if lang == 'rust':
        return 'main.rs', [[need('Rust compiler', 'rustc'), '--edition', '2021', '-O', 'main.rs', '-o', exe]], [exe], 'rustc'
    if lang == 'go':
        return 'main.go', [[need('Go', 'go'), 'build', '-o', exe, 'main.go']], [exe], 'go'
    if lang == 'csharp':
        return 'main.cs', [[need('C# compiler (Mono)', 'mcs', 'csc'), '-optimize+', '-out:prog.exe', 'main.cs']], [str(d / 'prog.exe')] if WIN else [need('Mono', 'mono'), 'prog.exe'], 'mono'
    if lang == 'pascal':
        return 'main.pas', [[need('Free Pascal', 'fpc'), '-O2', 'main.pas', '-o' + exe]], [exe], 'fpc'
    if lang == 'scala':
        return 'main.scala', [], [need('Scala', 'scala'), 'main.scala'], 'scala'
    for k, src, title, prog in (('javascript', 'main.js', 'Node.js', 'node'), ('ruby', 'main.rb', 'Ruby', 'ruby'), ('php', 'main.php', 'PHP', 'php'), ('perl', 'main.pl', 'Perl', 'perl')):
        if lang == k:
            return src, [], [need(title, prog), src], prog
    raise Refused(f'The runner does not know how to run {name or lang}')


# ---------- builds: one at a time, the last few are kept ----------
builder, builds, builds_lock = ThreadPoolExecutor(1), OrderedDict(), threading.Lock()


def build(key, lang, name, code):
    d = tmp / key
    d.mkdir(exist_ok=True)
    src, steps, run, using = plan(lang, name, code, d)
    (d / src).write_text(code, encoding='utf-8', newline='\n') if sys.version_info >= (3, 10) else (d / src).write_bytes(code.encode())
    for cmd in steps:
        r = execute(cmd, d, COMPILE_LIMIT)
        if r['late']:
            raise Refused(f'Compiling took more than {COMPILE_LIMIT} seconds')
        if r['code']:
            return {'ok': False, 'compile': (r['err'] + r['out']).strip().replace(str(d) + os.sep, '') or 'The compiler failed', 'using': using}
    return {'ok': True, 'id': key, 'using': using, 'run': run}


def compile_(q):
    lang, name, code = str(q['lang']), str(q.get('name', '')), str(q['code'])
    key = hashlib.sha256('\0'.join((lang, name, code)).encode('utf-8', 'surrogatepass')).hexdigest()[:24]
    with builds_lock:
        f = builds.get(key)
        # a missing compiler or an error is tried again: it may have been installed since
        if f is None or (f.done() and (f.exception() or not f.result()['ok'])):
            f = builds[key] = builder.submit(build, key, lang, name, code)
        builds.move_to_end(key)
        while len(builds) > KEEP and next(iter(builds.values())).done():
            shutil.rmtree(tmp / builds.popitem(last=False)[0], ignore_errors=True)
    try:
        r = f.result(15)                              # browsers give up on an extension's request after 30 s: it asks again
    except NotYet:
        return {'wait': True}
    return {k: v for k, v in r.items() if k != 'run'}


def test(q):
    with builds_lock:
        f = builds.get(str(q['id']))
    if not f or not f.done() or f.exception() or not f.result()['ok']:
        return {'gone': True}
    limit = min(max(float(q.get('limit', 2)), .1), RUN_LIMIT)
    d = tmp / str(q['id'])
    names = [q.get('infile') or '', q.get('outfile') or '']
    if any(n and not FILE.fullmatch(str(n)) for n in names):
        raise Refused('Bad file name')
    # no path in it and not one of the program's own files
    if any(n and (d / n).exists() and not n.lower().startswith(('input', 'output')) and n not in made for n in names):
        raise Refused('Bad file name')
    with one_run:                                     # one at a time, so the times mean something
        given = d / '.stdin'
        data = str(q.get('input', '')).encode('utf-8', 'surrogatepass')
        given.write_bytes(b'' if names[0] else data)
        if names[0]:
            (d / names[0]).write_bytes(data)
            made.add(names[0])
        if names[1]:
            made.add(names[1])
            (d / names[1]).write_bytes(b'')
        r = execute(f.result()['run'], d, limit + .5, given)
        if names[1]:
            with open(d / names[1], 'rb') as o:
                r['out'] = o.read(MAX_OUT).decode('utf-8', 'replace')
    r['late'] = r['late'] or r['ms'] > limit * 1000
    code = r['code']
    r['why'] = ''
    if code and not r['late'] and not r['full']:
        if code < 0:
            try:
                r['why'] = signal.Signals(-code).name
            except ValueError:
                r['why'] = f'signal {-code}'
        else:
            r['why'] = {0xC0000005: 'access violation', 0xC00000FD: 'stack overflow', 0xC0000094: 'division by zero'}.get(code, f'exit code {code}')
    return r


made = set()


# ---------- who may ask ----------
class Pairs:
    def __init__(self, more):
        self.lock = threading.Lock()
        try:
            self.known = [o for o in json.loads(STORE.read_text())['origins'] if EXT.fullmatch(o)]
        except (OSError, ValueError, KeyError, TypeError):
            self.known = []
        self.open = more or not self.known

    def ok(self, origin):
        with self.lock:
            if origin in self.known:
                return True
            if not self.open:
                return False
            self.open = False
            self.known.append(origin)
            STORE.write_text(json.dumps({'origins': self.known}))
            print(f'Paired with {origin}', flush=True)
            return True


class Handler(BaseHTTPRequestHandler):
    server_version, sys_version, timeout = 'r1cf', '', 60

    def log_message(self, *a):
        pass

    def reply(self, status, data=None):
        body = b'' if data is None else json.dumps(data).encode()
        self.send_response(status)
        origin = self.headers.get('Origin', '')
        if EXT.fullmatch(origin):
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
            if self.command == 'OPTIONS':
                self.send_header('Access-Control-Allow-Headers', 'Content-Type')
                self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def local(self):
        # the name a browser used to get here: another one means a website's address was pointed at this computer
        return self.headers.get('Host') in (f'127.0.0.1:{PORT}', f'localhost:{PORT}')

    def do_OPTIONS(self):
        self.reply(204 if self.local() else 403)

    def do_POST(self):
        origin = self.headers.get('Origin', '')
        if not self.local() or not EXT.fullmatch(origin) or self.headers.get_content_type() != 'application/json':
            return self.reply(403, {'error': 'Only the r1e9 extension may use this'})
        act = {'/compile': compile_, '/test': test}.get(self.path)
        if not act:
            return self.reply(404, {'error': 'No such address'})
        if not self.server.pairs.ok(origin):
            print(f'Refused {origin}: not paired. To allow it, restart with --pair', flush=True)
            return self.reply(403, {'error': 'The runner is paired with another browser. Restart it with --pair to add this one'})
        try:
            size = int(self.headers.get('Content-Length', ''))
            if not 0 <= size <= MAX_BODY:
                return self.reply(413, {'error': 'Too much input for the runner'})
            q = json.loads(self.rfile.read(size))
            self.reply(200, act(q))
        except Refused as e:
            self.reply(200, {'error': str(e)})
        except (ValueError, KeyError, TypeError, AttributeError):
            self.reply(400, {'error': 'The runner did not understand the request'})
        except ConnectionError:
            pass
        except OSError as e:
            self.reply(200, {'error': f'The runner could not run it: {e}'})


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = not WIN                     # on Windows it would let two runners share the port


def clean():
    with live_lock:
        for p in list(live):
            kill(p)
    shutil.rmtree(tmp, ignore_errors=True)


def main():
    atexit.register(clean)
    if not WIN:
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
        import resource
        soft, hard = resource.getrlimit(resource.RLIMIT_STACK)
        want = 256 << 20                              # as on Codeforces, for deep recursion
        try:
            resource.setrlimit(resource.RLIMIT_STACK, (want if hard == resource.RLIM_INFINITY else min(want, hard), hard))
        except (ValueError, OSError):
            pass
    try:
        server = Server(('127.0.0.1', PORT), Handler)
    except OSError as e:
        sys.exit(f'Could not start on port {PORT}: {e}. Is the runner already running?')
    server.pairs = Pairs('--pair' in sys.argv[1:])
    print(f'r1e9 runner is ready on 127.0.0.1:{PORT}. Keep this window open; Ctrl+C stops it.', flush=True)
    if server.pairs.open:
        print('Waiting for a browser: press Run on a problem page to pair it.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()

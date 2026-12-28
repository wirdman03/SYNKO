"""Deux surfaces persistantes par sortie X11. Commandes locales sur stdin."""
import ctypes as c
import json
import sys

x = c.CDLL('libX11.so.6')
composite = c.CDLL('libXcomposite.so.1')
D, W, I, U = c.c_void_p, c.c_ulong, c.c_int, c.c_uint

def bind(fn, result, *args):
    fn.argtypes, fn.restype = args, result
    return fn

display = bind(x.XOpenDisplay, D, c.c_char_p)(None)
if not display:
    sys.exit(1)
root = bind(x.XDefaultRootWindow, W, D)(display)
create = bind(x.XCreateSimpleWindow, W, D, W, I, I, U, U, U, W, W)
redirect = bind(composite.XCompositeRedirectWindow, None, D, W, I)
version = bind(composite.XCompositeQueryVersion, I, D, c.POINTER(I), c.POINTER(I))
if not version(display, c.byref(I()), c.byref(I())):
    sys.exit(2)
show = bind(x.XMapWindow, I, D, W)
front = bind(x.XRaiseWindow, I, D, W)
sync = bind(x.XSync, I, D, I)
pairs = []
for width, height, left, top in json.loads(sys.argv[1]):
    pair = []
    for side in range(2):
        win = create(display, root, left, top, width, height, 0, 0, 0)
        redirect(display, win, 0)  # CompositeRedirectAutomatic
        show(display, win)
        pair.append(win)
    front(display, pair[0])
    pairs.append(pair)
sync(display, 0)
print(json.dumps(pairs), flush=True)
for line in sys.stdin:
    side = int(line)
    for pair in pairs:
        front(display, pair[side])
    sync(display, 0)
    print(side, flush=True)

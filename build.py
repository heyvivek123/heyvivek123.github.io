"""Makes the small pictures, data.js and one index.html per page. Run it after a picture or a text changes."""
import colorsys, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = "100" # raise it here and in the first line of site.js after a change
A = ["Cover and contents","Creative imagination","Floral frenzy","Botanical garden silhouettes","Texture garden","Fabric finds","Hyper color pop","Color riot","Chromatic sculptures","Tactile chromatics","Fabrics for hyper color pop","Dreamform exaggerations","Abstract prints","Abstracted contours","Surreal fabric and unreal surfaces","Jungle chaos","Wild silhouettes","Jungle fabric and untamed textures"]
P = []
add = lambda project, kind, folder, items: P.extend((project, kind, f"{folder}/{f}", n) for f, n in items)
add("rybbon","Screens","w",[("desk-laptop","Your desk"),("files-dark","Files"),("sound-dark","Sound"),("camera-dark","Camera"),("scenes-dark","Scenes"),("second-screen-dark","Second screen"),("website-dark","The website"),("phone-0","The website on a phone"),("phone-1","Sending files, on a phone"),("phone-2","Sharing sound, on a phone"),("first-desk","The first version, Sidestep"),("first-scenes","Scenes in the first version"),("first-sound","Sound in the first version"),("first-camera","Camera in the first version")])
add("rybbon","Details","w",[("ring","Files on their way")])
add("amplify","Magazine","a",[(str(i),n) for i,n in enumerate(A)])
add("amplify","Magazine","m",[("0","The cover")])
add("inkmation","Posters","k",[("p0","Chrome falling through a ring of tickets"),("p1","Chrome and Zizi in front of an explosion"),("p3","Early bird tickets"),("p4","Illustrathon"),("p5","Call for sponsors"),("p6","The main poster for social media"),("p7","Chrome with a sheet of light"),("p8","Call for exhibitors"),("p9","See you at Inkmation"),("p10","Animation screening")])
add("inkmation","Passes","k",[("i0","Volunteer"),("i1","Guest"),("i2","Exhibitor"),("i3","VIP")])
add("inkmation","Stickers","k",[("s00","Born to art, forced to work"),("s01","I am not mad, just overstimulated"),("s02","Half in a window"),("s03","The Tetrix logo"),("s04","Creative club member"),("s05","I’m locking in"),("s06","Hyperfocus"),("s07","Emotional support headphones"),("s08","Hello, my name is"),("s09","Chrome with headphones"),("s10","My motivation has vanished"),("s11","Zizi at a desk"),("s12","Zizi in a drawing program"),("s13","You can do this!"),("s14","Chrome with a tablet"),("s15","Multitasking"),("s16","I love doing nothing"),("s17","I’m a drawer"),("chrome","Chrome"),("zizi","Zizi")])
add("inkmation","Identity","k",[("cover","The logo on a wall of drawings"),("1","Colour palette"),("8","The banner")])
add("inkmation","Photos","k",[("ew","The hall from above"),("eh","The doodle board"),("es","The stage"),("en","Hands that draw"),("ef","In the photo frame"),("ec","Stamps and ink"),("eg","The doodle board as a cat"),("ee","Zizi as a figurine"),("ed","Drawing at a table"),("ea","Drawings to take home"),("eb","The team")])
add("rove","Screens","t",[("home","Home"),("step-1","Plan the trip"),("step-2","Compare routes"),("step-3","Check the journey"),("step-4","Book the ticket"),("step-5","Ride with a QR ticket")])
add("rove","Details","t",[("route","The fastest route"),("map","The map"),("delay","A line is late"),("diverted","A bus is diverted"),("train","The next train"),("ticket","The ticket")])
add("rove","Identity","t",[("0","Rove"),("5","Logo and navigation"),("6","Colours and typefaces"),("12","Icons"),("11","Wireframes"),("13","The splash screen"),("15","Route results"),("17","Journey details"),("19","The ticket at the gate")])
os.makedirs("p", exist_ok=True)
def one(p):
    project, kind, f, name = p
    im = Image.open(f + ".webp"); w, h = im.size; clear = im.mode == "RGBA"
    to = f"p/{f.replace('/', '-')}.webp"
    s = im.copy(); s.thumbnail((720, 460)); s.save(to, quality=82, method=5)
    t = im.convert("RGBA").resize((48, 48)); votes = [0] * 24; light = n = strong = 0
    for r, g, b, a in t.getdata():
        if a < 128: continue
        H, S, L = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); n += 1; light += L
        if S > .3 and L > .25: votes[int(H * 24) % 24] += S * L; strong += 1
    hue = max(range(24), key=lambda i: votes[i] + .5 * (votes[i - 1] + votes[(i + 1) % 24]))
    # colours first, in the order of the rainbow; then what has none, from white to black
    order = ((hue + 1) % 24) + light / n * .5 if strong / n > .16 else 30 + (1 - light / n) * 10
    return dict(f=f, s=project, k=kind, n=name, w=w, h=h, c=round(order, 2), **({"t": 1} if clear else {}))
EXTRA = [("amplify", "Magazine", f"m/{n}", "A page") for n in (6, 8, 13, 19, 26, 30, 34)] + [("rybbon", "Screens", "w/orbs", "The camera")] # only for the piles on the first page
with ThreadPoolExecutor(4) as pool: list(pool.map(one, EXTRA)); D = list(pool.map(one, P))
open("data.js", "w").write("// Made by build.py: every piece on the site, with its place in the order of colours.\nexport const PIECES = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")).replace("},{", "},\n{") + ";\n")
PAGES = {"": ("Vivek Sagar, visual designer in Delhi", "I design brands, magazines, motion and apps."),
 "everything": ("Everything, Vivek Sagar", "Every piece from four projects, by project, by colour or by kind."),
 "about": ("About, Vivek Sagar", "I’m a visual designer in Delhi, studying design at NSUT."),
 "rybbon": ("Rybbon, Vivek Sagar", "One mouse and keyboard for your Mac and PC. Sound, camera and files cross over too."),
 "amplify": ("Amplify, Vivek Sagar", "A trend forecast magazine for spring and summer 2027, about dressing loud."),
 "inkmation": ("Inkmation, Vivek Sagar", "Branding for a creative event about illustration, animation and visual storytelling."),
 "rove": ("Rove, Vivek Sagar", "A transit app for quick and easy planning, paying and riding across Delhi."),
 "404": ("Not here, Vivek Sagar", "This page isn’t here.")}
shell = open("shell.html").read()
for page, (title, about) in PAGES.items():
    out = shell.replace("{title}", title).replace("{about}", about).replace("{path}", f"{page}/" if page and page != "404" else "").replace("{v}", V).replace("{robots}", '<meta name="robots" content="noindex">' if page == "404" else "")
    if page and page != "404": os.makedirs(page, exist_ok=True)
    open("404.html" if page == "404" else os.path.join(page, "index.html"), "w").write(out)
print(len(D), {k: sum(d["k"] == k for d in D) for k in {d["k"] for d in D}})

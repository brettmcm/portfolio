"""Generate the About photo strip from local originals; never commits or publishes."""
import argparse
import hashlib
import io
import json
import re
import subprocess
import tempfile
import time
from pathlib import Path
from PIL import Image, ImageOps, ImageCms, UnidentifiedImageError

ROOT = Path(__file__).resolve().parent.parent
EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.heic', '.heif'}
WIDTHS = (320, 480, 640, 960, 1280, 1600, 1920)
RECIPE = b'about-webp-q82-v1'

def natural_key(path):
    return tuple((0,int(p)) if p.isdigit() else (1,p.casefold()) for p in re.split(r'(\d+)',path.name))

def sources(root):
    folder = root / 'images/about'
    folder.mkdir(parents=True, exist_ok=True)
    return sorted((p for p in folder.iterdir() if p.is_file() and not p.is_symlink() and not p.name.startswith('.') and p.suffix.lower() in EXTENSIONS), key=natural_key)

def open_photo(path):
    try:
        with Image.open(path) as image:
            return prepare(image)
    except UnidentifiedImageError:
        if path.suffix.lower() not in {'.heic','.heif'}:
            raise
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory)/'photo.png'
            subprocess.run(['sips','-s','format','png',str(path),'--out',str(out)],check=True,stdout=subprocess.DEVNULL)
            with Image.open(out) as image:
                return prepare(image)

def prepare(image):
    image=ImageOps.exif_transpose(image)
    if image.info.get('icc_profile'):
        try:
            image=ImageCms.profileToProfile(image,ImageCms.ImageCmsProfile(io.BytesIO(image.info['icc_profile'])),ImageCms.createProfile('sRGB'),outputMode='RGB')
        except (OSError, ValueError, ImageCms.PyCMSError):
            image=image.convert('RGB')
    if image.mode != 'RGB':
        image=image.convert('RGB')
    return image.copy()

def photo_record(root,path):
    digest=hashlib.sha256(RECIPE+path.read_bytes()).hexdigest()[:16]
    image=open_photo(path)
    width,height=image.size
    maximum=min(width,WIDTHS[-1])
    sizes=sorted({w for w in WIDTHS if w < maximum}|{maximum})
    if len(sizes)<2 and maximum>1:
        sizes.insert(0,max(1,maximum//2))
    if len(sizes)<2:
        raise ValueError('Image needs at least two pixels in width')
    variants=[]
    directory=root/'images/responsive/about'
    directory.mkdir(parents=True,exist_ok=True)
    for target in sizes:
        relative=f'images/responsive/about/photo-{digest}-{target}.webp'
        output=root/relative
        if not output.exists():
            resized=image.resize((target,max(1,round(height*target/width))),Image.Resampling.LANCZOS)
            # Creating a clean RGB canvas omits EXIF, GPS and source metadata.
            clean=Image.new('RGB',resized.size)
            clean.paste(resized)
            temp=output.with_suffix('.tmp')
            clean.save(temp,format='WEBP',quality=82,method=6)
            temp.replace(output)
        variants.append({'src':'/'+relative,'width':target})
    return {'id':digest,'width':width,'height':height,'variants':variants}

def records(root):
    photos=[]
    seen=set()
    for path in sources(root):
        record=photo_record(root,path)
        if record['id'] not in seen:
            photos.append(record)
            seen.add(record['id'])
    # Shuffle deterministically by the selected content, not filenames.
    # A new set of pictures produces a new order; identical sets stay stable.
    seed=hashlib.sha256(('about-order-v1:' + ':'.join(sorted(seen))).encode()).digest()
    photos.sort(key=lambda item: hashlib.sha256(seed+item['id'].encode()).digest())
    return photos

def atomic_write(path, content):
    temp=path.with_suffix(path.suffix+'.tmp')
    temp.write_text(content)
    temp.replace(path)

def update(root=ROOT, clear=False):
    manifest=root/'images/about-photo-manifest.json'
    photos=records(root)
    if not photos and not clear:
        print('No local input photos; retained current selection.',flush=True)
        return
    output=json.dumps(photos,indent=2)+'\n'
    old=manifest.read_text() if manifest.exists() else '[]\n'
    if output==old:
        return
    atomic_write(manifest,output)
    try:
        subprocess.run(['node',str(root/'scripts/about-photo-strip.mjs')],cwd=root,check=True)
    except Exception:
        atomic_write(manifest,old)
        raise
    print(f'Updated local About preview with {len(photos)} optimized photos.',flush=True)

def snapshot():
    return tuple((p.name,p.stat().st_size,p.stat().st_mtime_ns) for p in sources(ROOT))

def watch():
    last=None
    seen=False
    while True:
        try:
            current=snapshot()
            if current!=last:
                time.sleep(1)
                if current!=snapshot():
                    continue
                if current or seen:
                    update(clear=seen and not current)
                seen=seen or bool(current)
                last=current
        except Exception as exc:
            print(f'About photos: {exc}',flush=True)
            time.sleep(3)
        time.sleep(2)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--watch',action='store_true')
    parser.add_argument('--clear',action='store_true',help='Restore placeholders when input folder is empty')
    args=parser.parse_args()
    if args.watch:
        watch()
    else:
        update(clear=args.clear)

"""Free face animation for real photos (IN COMMON v2, owner Nov 29: "keep it free", no fal).

1) LivePortrait (open source, KwaiVGI/LivePortrait, MIT code; weights from HF KwaiVGI/LivePortrait) animates a still
   portrait with a bundled driving clip (d0 = turn + smile + back, 3.1 s), on CPU: about 7 min per clip.
2) Each frame is cut out with rembg birefnet-portrait and saved as WebP with alpha -> <out>/f000.webp ...

  python3 ig-news/tools/animface.py <photo.jpg> <out_dir> [--driving d0] [--lp ~/lp] [--py ~/lpenv/bin/python] [--h 1000]
  python3 ig-news/tools/animface.py --matte <animated.mp4> <out_dir> [--h 1000]     (step 2 only)

Setup once (not in the repo): git clone https://github.com/KwaiVGI/LivePortrait ~/lp; python3 -m venv ~/lpenv;
~/lpenv/bin/pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu; ~/lpenv/bin/pip install
"numpy<2.3" pyyaml opencv-python-headless scipy imageio lmdb tqdm rich ffmpeg-python onnx scikit-image matplotlib
imageio-ffmpeg tyro pykalman pillow onnxruntime huggingface_hub requests; then download weights with huggingface_hub
snapshot_download('KwaiVGI/LivePortrait', local_dir='~/lp/pretrained_weights', allow_patterns=['liveportrait/*','insightface/*']).
"""
import os, sys, subprocess, pathlib, tempfile


def matte(video, out, h=1000, batch=8):
    """Cut out every frame (BiRefNet portrait). Runs in fresh processes of `batch` frames: onnxruntime memory grows per
    frame on CPU and slows down, so each batch starts clean. Frames already done are kept (safe to re-run)."""
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    src = out / '_src'
    if not src.exists():
        src.mkdir(); subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), str(src / '%03d.png')], check=True)
    files = sorted(src.glob('*.png'))
    todo = [i for i in range(len(files)) if not (out / f'f{i:03d}.webp').exists()]
    for k in range(0, len(todo), batch):
        subprocess.run([sys.executable, __file__, '--matte-batch', str(out), str(h)] + [str(i) for i in todo[k:k + batch]], check=True)
    import shutil; shutil.rmtree(src)
    print(f'{len(files)} frames -> {out}')


def matte_batch(out, h, idx):
    from PIL import Image
    from rembg import remove, new_session
    import onnxruntime as ort
    so = ort.SessionOptions(); so.enable_cpu_mem_arena = False; so.intra_op_num_threads = 4   # the arena OOMs this box
    out = pathlib.Path(out); s = new_session('birefnet-portrait', sess_opts=so)
    for i in idx:
        o = remove(Image.open(out / '_src' / f'{i + 1:03d}.png').convert('RGB'), session=s)
        if o.height != h: o = o.resize((round(o.width * h / o.height), h), Image.LANCZOS)
        o.save(out / f'f{i:03d}.webp', quality=82, method=5)


def main(a):
    get = lambda k, d: a[a.index(k) + 1] if k in a else d
    h = int(get('--h', 1000))
    if a[0] == '--matte-batch': return matte_batch(a[1], int(a[2]), [int(x) for x in a[3:]])
    if a[0] == '--matte': return matte(a[1], a[2], h)
    lp = pathlib.Path(os.path.expanduser(get('--lp', '~/lp'))); py = os.path.expanduser(get('--py', '~/lpenv/bin/python'))
    drv = get('--driving', 'd0'); src = pathlib.Path(a[0]).resolve(); out = pathlib.Path(a[1]).resolve()
    tmp = pathlib.Path(tempfile.mkdtemp())
    subprocess.run([py, 'inference.py', '-s', str(src), '-d', f'assets/examples/driving/{drv}.mp4', '-o', str(tmp), '--flag-force-cpu',
                    '--source-max-dim', '1024'], cwd=lp, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    vid = tmp / f'{src.stem}--{drv}.mp4'
    matte(vid, out, h)


if __name__ == '__main__':
    main(sys.argv[1:])

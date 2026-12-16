import type { Page } from "@playwright/test";

/**
 * Draws a red rectangle around every area where two PNGs differ, on copies of both, so the same spot can be found on each
 * side of a side-by-side view. Returns no boxes (and no marked images) when they match; the diff picture is always returned. The work runs on a canvas in the given
 * blank page, so no image library is needed.
 */
export async function highlightMismatch(blank: Page, expected: Buffer, actual: Buffer) {
    const out = await blank.evaluate(async ([a, b]) => {
        const load = (data: string) => new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('could not decode a screenshot'));
            img.src = `data:image/png;base64,${data}`;
        });
        const images = [await load(a), await load(b)];
        const width = Math.max(...images.map(i => i.width));
        const height = Math.max(...images.map(i => i.height));
        const canvases = images.map(img => {
            const canvas = Object.assign(document.createElement('canvas'), { width, height });
            const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
            ctx.drawImage(img, 0, 0);
            return { canvas, ctx };
        });
        const [x, y] = canvases.map(c => c.ctx.getImageData(0, 0, width, height).data);

        // Count differing pixels per cell. Faint differences (font smoothing) are ignored; an area only one image has counts.
        const CELL = 16, TOLERANCE = 50, MIN_PIXELS = 8;
        const cols = Math.ceil(width / CELL), rows = Math.ceil(height / CELL);
        const count = new Uint32Array(cols * rows);
        for (let p = 0; p < width * height; p++) {
            const i = p * 4;
            if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2]), Math.abs(x[i + 3] - y[i + 3])) > TOLERANCE)
                count[Math.floor(p / width / CELL) * cols + Math.floor((p % width) / CELL)]++;
        }

        // Join neighbouring cells (bridging one-cell gaps) into one box each.
        const seen = new Uint8Array(cols * rows);
        const boxes: { x: number; y: number; width: number; height: number }[] = [];
        for (let start = 0; start < count.length; start++) {
            if (seen[start] || count[start] < MIN_PIXELS) continue;
            let left = cols, right = 0, top = rows, bottom = 0;
            const stack = [start];
            seen[start] = 1;
            while (stack.length) {
                const cell = stack.pop()!;
                const cx = cell % cols, cy = Math.floor(cell / cols);
                left = Math.min(left, cx); right = Math.max(right, cx); top = Math.min(top, cy); bottom = Math.max(bottom, cy);
                for (let ny = Math.max(0, cy - 2); ny <= Math.min(rows - 1, cy + 2); ny++)
                    for (let nx = Math.max(0, cx - 2); nx <= Math.min(cols - 1, cx + 2); nx++) {
                        const n = ny * cols + nx;
                        if (!seen[n] && count[n] >= MIN_PIXELS) { seen[n] = 1; stack.push(n); }
                    }
            }
            const PAD = 6; // keeps the outline off the content it surrounds
            const bx = Math.max(0, left * CELL - PAD), by = Math.max(0, top * CELL - PAD);
            boxes.push({ x: bx, y: by, width: Math.min(width, (right + 1) * CELL + PAD) - bx, height: Math.min(height, (bottom + 1) * CELL + PAD) - by });
        }

        // Diff picture (what Playwright's own report calls "diff"): the current page faded out, differing pixels in red. The report's
        // Slider tab only renders when a diff image is attached, so this is always produced, whether or not anything differs.
        const diffCanvas = Object.assign(document.createElement('canvas'), { width, height });
        const diffCtx = diffCanvas.getContext('2d')!;
        const diffData = diffCtx.createImageData(width, height);
        for (let p = 0; p < width * height; p++) {
            const i = p * 4;
            const differs = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2]), Math.abs(x[i + 3] - y[i + 3])) > TOLERANCE;
            diffData.data[i] = differs ? 255 : 255 - (255 - y[i]) * 0.25;
            diffData.data[i + 1] = differs ? 0 : 255 - (255 - y[i + 1]) * 0.25;
            diffData.data[i + 2] = differs ? 0 : 255 - (255 - y[i + 2]) * 0.25;
            diffData.data[i + 3] = 255;
        }
        diffCtx.putImageData(diffData, 0, 0);
        const diff = diffCanvas.toDataURL('image/png').split(',')[1];
        if (!boxes.length) return { boxes, images: [] as string[], diff };

        for (const { ctx } of canvases) {
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 4;
            // Keep the whole outline inside the image, so boxes touching an edge stay visible.
            for (const box of boxes) ctx.strokeRect(box.x + 2, box.y + 2, Math.max(1, box.width - 4), Math.max(1, box.height - 4));
        }
        return { boxes, images: canvases.map(c => c.canvas.toDataURL('image/png').split(',')[1]), diff };
    }, [expected.toString('base64'), actual.toString('base64')] as const);
    const [markedExpected, markedActual] = out.images.map(d => Buffer.from(d, 'base64'));
    return { boxes: out.boxes, expected: markedExpected, actual: markedActual, diff: Buffer.from(out.diff, 'base64') };
}
